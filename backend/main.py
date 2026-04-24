from typing import Optional

import uvicorn
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from nlp_scorer import calculate_final_score, preprocess_text
from ocr_engine import extract_text


app = FastAPI(
    title="AutoGrade API",
    description="Intelligent Auto-Grading System for Handwritten Descriptive Answers",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "AutoGrade API is running", "status": "ok"}


@app.post("/api/grade")
async def grade_answer(
    image: UploadFile = File(..., description="Handwritten answer image (JPG/PNG)"),
    model_answer: str = Form(..., description="Model/correct answer text"),
    max_marks: float = Form(..., description="Maximum marks for this question"),
    question: Optional[str] = Form(None, description="Question text (optional, for display)"),
    rouge_weight: Optional[float] = Form(0.25),
    tfidf_weight: Optional[float] = Form(0.25),
    bert_weight: Optional[float] = Form(0.50),
):
    if image.content_type not in ["image/jpeg", "image/png", "image/jpg"]:
        raise HTTPException(status_code=400, detail="Only JPG/PNG images are supported")

    image_bytes = await image.read()
    if len(image_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty image file")

    try:
        ocr_result = extract_text(image_bytes)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"OCR failed: {exc}") from exc

    extracted_text = ocr_result["text"]
    if not extracted_text.strip():
        return {
            "success": False,
            "error": "Could not extract any text from the image. Please ensure the image is clear.",
            "ocr_result": ocr_result,
        }

    weights = {
        "rouge": rouge_weight or 0.0,
        "tfidf": tfidf_weight or 0.0,
        "bert": bert_weight or 0.0,
    }
    total = sum(weights.values())
    if total <= 0:
        weights = {"rouge": 0.25, "tfidf": 0.25, "bert": 0.50}
    else:
        weights = {k: v / total for k, v in weights.items()}

    try:
        scoring_result = calculate_final_score(
            student_raw=extracted_text,
            model_answer=model_answer,
            max_marks=max_marks,
            weights=weights,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Scoring failed: {exc}") from exc

    return {
        "success": True,
        "question": question or "N/A",
        "ocr": {
            "extracted_text": extracted_text,
            "confidence": ocr_result["ocr_confidence"],
            "word_count": ocr_result["word_count"],
            "preprocessed_text": preprocess_text(extracted_text),
        },
        "model_answer": model_answer,
        "scoring": scoring_result,
    }


@app.post("/api/grade-text")
async def grade_text_only(
    student_answer: str = Form(...),
    model_answer: str = Form(...),
    max_marks: float = Form(...),
    question: Optional[str] = Form(None),
):
    try:
        scoring_result = calculate_final_score(
            student_raw=student_answer,
            model_answer=model_answer,
            max_marks=max_marks,
        )
        return {
            "success": True,
            "question": question or "N/A",
            "ocr": {
                "extracted_text": student_answer,
                "confidence": 100.0,
                "word_count": len(student_answer.split()),
                "preprocessed_text": preprocess_text(student_answer),
            },
            "model_answer": model_answer,
            "scoring": scoring_result,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
