import os
import shutil

import cv2
import numpy as np
import pytesseract

try:
    import easyocr
except Exception:  # pragma: no cover - optional fallback
    easyocr = None


EASYOCR_READER = None
def _configure_tesseract() -> None:
    """
    Configure pytesseract executable path on Windows/portable setups.
    Priority:
    1) TESSERACT_CMD env var
    2) tesseract available in PATH
    3) Common Windows install locations
    """
    env_cmd = os.getenv("TESSERACT_CMD")
    if env_cmd and os.path.exists(env_cmd):
        pytesseract.pytesseract.tesseract_cmd = env_cmd
        return

    if shutil.which("tesseract"):
        return

    candidate_paths = [
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    ]
    for path in candidate_paths:
        if os.path.exists(path):
            pytesseract.pytesseract.tesseract_cmd = path
            return


def _get_easyocr_reader():
    global EASYOCR_READER
    if easyocr is None:
        return None
    if EASYOCR_READER is None:
        EASYOCR_READER = easyocr.Reader(["en"], gpu=False, verbose=False)
    return EASYOCR_READER



def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess handwritten image for better OCR accuracy.
    Steps: grayscale -> denoise -> adaptive threshold -> morphology cleanup.
    """
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Unable to decode image. Please upload a valid JPG/PNG file.")

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    denoised = cv2.fastNlMeansDenoising(gray, h=10)
    thresh = cv2.adaptiveThreshold(
        denoised,
        255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        11,
        2,
    )

    kernel = np.ones((1, 1), np.uint8)
    cleaned = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel)
    return cleaned


def _generate_ocr_candidates(image_bytes: bytes) -> list[np.ndarray]:
    """Build multiple OCR candidate images for difficult handwriting."""
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Unable to decode image. Please upload a valid JPG/PNG file.")

    # Upscale to help OCR on handwriting strokes.
    img = cv2.resize(img, None, fx=1.6, fy=1.6, interpolation=cv2.INTER_CUBIC)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # 1) Legacy adaptive threshold pipeline.
    adaptive = preprocess_image(cv2.imencode(".png", img)[1].tobytes())

    # 2) Slight denoise + Otsu often works better for clean notebook shots.
    denoised = cv2.GaussianBlur(gray, (3, 3), 0)
    _, otsu = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # 3) Blue-ink isolation for pen-on-paper images.
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    blue_mask = cv2.inRange(hsv, (85, 30, 30), (145, 255, 255))
    blue_ink = 255 - blue_mask  # Dark text on light background for tesseract.

    # 4) Raw grayscale fallback.
    return [adaptive, otsu, blue_ink, gray]


def _extract_from_candidate(candidate: np.ndarray, config: str) -> tuple[str, float, int]:
    full_text = pytesseract.image_to_string(candidate, config=config).strip()
    data = pytesseract.image_to_data(
        candidate, config=config, output_type=pytesseract.Output.DICT
    )

    words = []
    confidences = []
    for i, word in enumerate(data["text"]):
        cleaned = word.strip()
        if not cleaned:
            continue

        try:
            conf = int(float(data["conf"][i]))
        except (ValueError, TypeError):
            continue

        if conf > 20:
            words.append(cleaned)
            confidences.append(conf)

    # Keep model text from image_to_string (better sentence continuity).
    text = " ".join(full_text.split())
    avg_confidence = sum(confidences) / len(confidences) if confidences else 0.0
    word_count = len(text.split())
    return text, avg_confidence, word_count


def _readability_factor(text: str) -> float:
    """Estimate if OCR output looks like natural text, not symbol noise."""
    if not text:
        return 0.0

    total = len(text)
    alpha_num_space = sum(ch.isalnum() or ch.isspace() for ch in text)
    alphabetic = sum(ch.isalpha() for ch in text)
    readable_ratio = alpha_num_space / total
    alpha_ratio = alphabetic / total

    # Favor outputs that look like sentence text.
    return max(0.05, min(1.0, (0.6 * readable_ratio) + (0.4 * alpha_ratio)))


def _easyocr_extract(image_bytes: bytes) -> tuple[str, float, int]:
    reader = _get_easyocr_reader()
    if reader is None:
        return "", 0.0, 0

    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        return "", 0.0, 0

    results = reader.readtext(img, detail=1, paragraph=False)
    if not results:
        return "", 0.0, 0

    parts = []
    confidences = []
    for item in results:
        if len(item) < 2:
            continue
        text = str(item[1]).strip()
        conf = float(item[2]) if len(item) >= 3 else 0.5
        if text:
            parts.append(text)
            confidences.append(conf)

    merged_text = " ".join(parts).strip()
    if not merged_text:
        return "", 0.0, 0

    avg_conf = (sum(confidences) / len(confidences) * 100.0) if confidences else 0.0
    return merged_text, avg_conf, len(merged_text.split())


def extract_text(image_bytes: bytes) -> dict:
    """
    Extract text from handwritten answer image using Tesseract OCR.
    Returns extracted text and confidence score.
    """
    _configure_tesseract()
    candidates = _generate_ocr_candidates(image_bytes)
    configs = [
        r"--oem 3 --psm 4 -c preserve_interword_spaces=1",
        r"--oem 3 --psm 6 -c preserve_interword_spaces=1",
        r"--oem 3 --psm 11 -c preserve_interword_spaces=1",
    ]

    best_text = ""
    best_conf = 0.0
    best_word_count = 0
    best_score = -1.0

    for candidate in candidates:
        for config in configs:
            text, confidence, word_count = _extract_from_candidate(candidate, config)
            if word_count == 0:
                continue

            # Balance confidence, completeness, and text readability.
            score = confidence * np.log1p(word_count) * _readability_factor(text)
            if score > best_score:
                best_score = score
                best_text = text
                best_conf = confidence
                best_word_count = word_count

    # Handwriting fallback: EasyOCR is often better for cursive/pen text.
    easy_text, easy_conf, easy_words = _easyocr_extract(image_bytes)
    if easy_words > 0:
        easy_score = easy_conf * np.log1p(easy_words) * _readability_factor(easy_text)
        if easy_score > best_score:
            best_score = easy_score
            best_text = easy_text
            best_conf = easy_conf
            best_word_count = easy_words

    return {
        "text": best_text,
        "ocr_confidence": round(best_conf, 2),
        "word_count": best_word_count,
    }
