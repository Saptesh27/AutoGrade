# 🎓 Cursor Prompt — Intelligent Auto-Grading System
## "Deep Learning Enhanced Intelligent Grading System for Handwritten Descriptive Answers"

---

## 📋 PROJECT OVERVIEW

Build a full-stack web application that:
1. Accepts a **handwritten answer image** uploaded by a student
2. Uses **OCR (Tesseract)** to extract text from the image
3. Compares extracted text against a **teacher-provided model answer** using THREE NLP methods:
   - ROUGE-L (lexical surface matching)
   - TF-IDF Cosine Similarity (statistical)
   - BERT / Sentence-Transformers (deep semantic similarity) ← primary method
4. Returns a **final weighted score** out of the max marks, plus a per-method breakdown

This is an M.Tech seminar demonstration project. It must be fully functional and visually impressive.

---

## 🗂️ PROJECT STRUCTURE TO CREATE

```
autograde-system/
├── backend/
│   ├── main.py                  # FastAPI app
│   ├── ocr_engine.py            # Tesseract OCR + OpenCV preprocessing
│   ├── nlp_scorer.py            # ROUGE-L, TF-IDF, BERT scoring
│   ├── requirements.txt
│   └── sample_answers/          # sample test images
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── UploadSection.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   ├── MethodBreakdown.jsx
│   │   │   └── ComparisonTable.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## ⚙️ TECH STACK (Optimized for 1-Day Build)

### Backend
- **Python 3.10+**
- **FastAPI** (NOT Flask — faster, async, auto Swagger docs)
- **Uvicorn** (ASGI server)
- **OpenCV (cv2)** — image preprocessing (grayscale, denoise, threshold)
- **pytesseract** — OCR (Tesseract must be installed on system)
- **sentence-transformers** — BERT-based semantic similarity (`all-MiniLM-L6-v2`)
- **rouge-score** — ROUGE-L calculation
- **scikit-learn** — TF-IDF vectorizer + cosine similarity
- **nltk** — text preprocessing (stopwords, lemmatizer)
- **python-multipart** — for FastAPI file upload support
- **Pillow (PIL)** — image handling

### Frontend
- **React 18 + Vite** (fast HMR, no CRA overhead)
- **Tailwind CSS v3** (utility-first styling)
- **Axios** (HTTP requests to FastAPI)
- **react-dropzone** (drag-and-drop image upload)
- **recharts** (similarity score bar charts)

---

## 🔧 BACKEND IMPLEMENTATION

### `backend/requirements.txt`
```
fastapi==0.111.0
uvicorn==0.29.0
python-multipart==0.0.9
opencv-python==4.9.0.80
pytesseract==0.3.10
Pillow==10.3.0
sentence-transformers==2.7.0
rouge-score==0.1.2
scikit-learn==1.4.2
nltk==3.8.1
numpy==1.26.4
```

---

### `backend/ocr_engine.py`

```python
import cv2
import numpy as np
import pytesseract
from PIL import Image
import io

def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess handwritten image for better OCR accuracy.
    Steps: grayscale → denoise → adaptive threshold → deskew
    """
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Denoise
    denoised = cv2.fastNlMeansDenoising(gray, h=10)
    
    # Adaptive threshold (handles uneven lighting in handwriting)
    thresh = cv2.adaptiveThreshold(
        denoised, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY, 11, 2
    )
    
    # Morphological cleanup
    kernel = np.ones((1, 1), np.uint8)
    cleaned = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel)
    
    return cleaned


def extract_text(image_bytes: bytes) -> dict:
    """
    Extract text from handwritten answer image using Tesseract OCR.
    Returns extracted text and confidence score.
    """
    processed = preprocess_image(image_bytes)
    
    # Tesseract config: PSM 6 = uniform block of text (good for answer sheets)
    config = r'--oem 3 --psm 6'
    
    # Get text with confidence
    data = pytesseract.image_to_data(
        processed,
        config=config,
        output_type=pytesseract.Output.DICT
    )
    
    # Extract text and filter low-confidence words
    words = []
    confidences = []
    for i, word in enumerate(data['text']):
        conf = int(data['conf'][i])
        if conf > 30 and word.strip():
            words.append(word)
            confidences.append(conf)
    
    extracted_text = ' '.join(words)
    avg_confidence = sum(confidences) / len(confidences) if confidences else 0
    
    return {
        "text": extracted_text,
        "ocr_confidence": round(avg_confidence, 2),
        "word_count": len(words)
    }
```

---

### `backend/nlp_scorer.py`

```python
import re
import string
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from rouge_score import rouge_scorer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer, util

# Download NLTK data on first run
nltk.download('stopwords', quiet=True)
nltk.download('wordnet', quiet=True)
nltk.download('punkt', quiet=True)

# Load BERT model once at startup (cached globally)
print("Loading Sentence-Transformer model...")
BERT_MODEL = SentenceTransformer('all-MiniLM-L6-v2')
print("Model loaded successfully.")

lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words('english'))


def preprocess_text(text: str) -> str:
    """Clean and normalize text for NLP scoring."""
    # Lowercase
    text = text.lower()
    # Remove punctuation
    text = text.translate(str.maketrans('', '', string.punctuation))
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    # Tokenize, remove stopwords, lemmatize
    tokens = text.split()
    tokens = [lemmatizer.lemmatize(t) for t in tokens if t not in stop_words]
    return ' '.join(tokens)


def score_rouge_l(student_text: str, model_text: str) -> float:
    """Calculate ROUGE-L F1 score between student and model answer."""
    scorer = rouge_scorer.RougeScorer(['rougeL'], use_stemmer=True)
    scores = scorer.score(model_text, student_text)
    return round(scores['rougeL'].fmeasure, 4)


def score_tfidf(student_text: str, model_text: str) -> float:
    """Calculate TF-IDF cosine similarity between student and model answer."""
    if not student_text.strip() or not model_text.strip():
        return 0.0
    
    vectorizer = TfidfVectorizer()
    try:
        vectors = vectorizer.fit_transform([student_text, model_text])
        similarity = cosine_similarity(vectors[0], vectors[1])[0][0]
        return round(float(similarity), 4)
    except Exception:
        return 0.0


def score_bert(student_text: str, model_text: str) -> float:
    """
    Calculate semantic similarity using Sentence-BERT embeddings.
    This is the most accurate method — captures meaning, not just keywords.
    """
    if not student_text.strip() or not model_text.strip():
        return 0.0
    
    emb_student = BERT_MODEL.encode(student_text, convert_to_tensor=True)
    emb_model = BERT_MODEL.encode(model_text, convert_to_tensor=True)
    similarity = util.cos_sim(emb_student, emb_model).item()
    
    # Normalize: cosine similarity can be negative, clamp to [0, 1]
    similarity = max(0.0, min(1.0, similarity))
    return round(similarity, 4)


def calculate_final_score(
    student_raw: str,
    model_answer: str,
    max_marks: float,
    weights: dict = None
) -> dict:
    """
    Master scoring function.
    Runs all 3 NLP methods and returns weighted final marks.
    
    Default weights: ROUGE=0.25, TF-IDF=0.25, BERT=0.50
    BERT gets highest weight because it captures semantics.
    """
    if weights is None:
        weights = {"rouge": 0.25, "tfidf": 0.25, "bert": 0.50}
    
    # Preprocess both texts
    student_clean = preprocess_text(student_raw)
    model_clean = preprocess_text(model_answer)
    
    # Run all 3 methods
    rouge_score = score_rouge_l(student_raw, model_answer)  # ROUGE works better on raw text
    tfidf_score = score_tfidf(student_clean, model_clean)
    bert_score = score_bert(student_raw, model_answer)       # BERT works better on raw text
    
    # Weighted combination
    weighted_similarity = (
        rouge_score * weights["rouge"] +
        tfidf_score * weights["tfidf"] +
        bert_score * weights["bert"]
    )
    
    final_marks = round(weighted_similarity * max_marks, 2)
    
    return {
        "rouge_l_score": rouge_score,
        "tfidf_score": tfidf_score,
        "bert_score": bert_score,
        "weighted_similarity": round(weighted_similarity, 4),
        "final_marks": final_marks,
        "max_marks": max_marks,
        "percentage": round(weighted_similarity * 100, 2),
        "grade": _get_grade(weighted_similarity),
        "weights_used": weights
    }


def _get_grade(similarity: float) -> str:
    """Convert similarity score to letter grade."""
    if similarity >= 0.85:
        return "O (Outstanding)"
    elif similarity >= 0.70:
        return "A+ (Excellent)"
    elif similarity >= 0.55:
        return "A (Good)"
    elif similarity >= 0.40:
        return "B (Average)"
    elif similarity >= 0.25:
        return "C (Below Average)"
    else:
        return "F (Insufficient)"
```

---

### `backend/main.py`

```python
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn

from ocr_engine import extract_text
from nlp_scorer import calculate_final_score, preprocess_text

app = FastAPI(
    title="AutoGrade API",
    description="Intelligent Auto-Grading System for Handwritten Descriptive Answers",
    version="1.0.0"
)

# Allow React frontend to call this API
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
    """
    Main grading endpoint.
    
    1. Accept handwritten image + model answer + max marks
    2. Run OCR to extract student's text
    3. Run NLP scoring (ROUGE + TF-IDF + BERT)
    4. Return final marks + detailed breakdown
    """
    # Validate file type
    if image.content_type not in ["image/jpeg", "image/png", "image/jpg"]:
        raise HTTPException(
            status_code=400,
            detail="Only JPG/PNG images are supported"
        )
    
    # Read image bytes
    image_bytes = await image.read()
    if len(image_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty image file")
    
    # Step 1: OCR extraction
    try:
        ocr_result = extract_text(image_bytes)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR failed: {str(e)}")
    
    extracted_text = ocr_result["text"]
    
    if not extracted_text.strip():
        return {
            "success": False,
            "error": "Could not extract any text from the image. Please ensure the image is clear.",
            "ocr_result": ocr_result
        }
    
    # Step 2: NLP scoring
    weights = {
        "rouge": rouge_weight,
        "tfidf": tfidf_weight,
        "bert": bert_weight
    }
    
    # Normalize weights (in case they don't sum to 1)
    total = sum(weights.values())
    weights = {k: v / total for k, v in weights.items()}
    
    try:
        scoring_result = calculate_final_score(
            student_raw=extracted_text,
            model_answer=model_answer,
            max_marks=max_marks,
            weights=weights
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoring failed: {str(e)}")
    
    # Combine results
    return {
        "success": True,
        "question": question or "N/A",
        "ocr": {
            "extracted_text": extracted_text,
            "confidence": ocr_result["ocr_confidence"],
            "word_count": ocr_result["word_count"],
            "preprocessed_text": preprocess_text(extracted_text)
        },
        "model_answer": model_answer,
        "scoring": scoring_result
    }


@app.post("/api/grade-text")
async def grade_text_only(
    student_answer: str = Form(...),
    model_answer: str = Form(...),
    max_marks: float = Form(...),
    question: Optional[str] = Form(None),
):
    """
    Grade typed text directly (no OCR step).
    Useful for testing or demo mode.
    """
    try:
        scoring_result = calculate_final_score(
            student_raw=student_answer,
            model_answer=model_answer,
            max_marks=max_marks
        )
        return {
            "success": True,
            "question": question or "N/A",
            "ocr": {
                "extracted_text": student_answer,
                "confidence": 100.0,
                "word_count": len(student_answer.split()),
                "preprocessed_text": preprocess_text(student_answer)
            },
            "model_answer": model_answer,
            "scoring": scoring_result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
```

---

## 🎨 FRONTEND IMPLEMENTATION

### `frontend/package.json`
```json
{
  "name": "autograde-frontend",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "axios": "^1.7.2",
    "react-dropzone": "^14.2.3",
    "recharts": "^2.12.7"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.4",
    "vite": "^5.3.1"
  }
}
```

---

### `frontend/src/App.jsx`

Build a COMPLETE, BEAUTIFUL React app with these sections:

#### App Layout (dark academic theme — navy + gold accents):
```
┌─────────────────────────────────────────────────────┐
│  🎓 AutoGrade AI  |  Intelligent Answer Evaluator   │
│     M.Tech Seminar Demo · Deep Learning NLP         │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌── STEP 1: Question Setup ────────────────────┐   │
│  │  Question text (optional)                    │   │
│  │  Model Answer (textarea)                     │   │
│  │  Max Marks (number input)                    │   │
│  │  Weight sliders: ROUGE | TF-IDF | BERT       │   │
│  └──────────────────────────────────────────────┘   │
│                                                     │
│  ┌── STEP 2: Upload Answer ─────────────────────┐   │
│  │  Drag & drop zone  |  OR type answer text    │   │
│  │  Image preview after upload                  │   │
│  │  [Grade Answer →] button                     │   │
│  └──────────────────────────────────────────────┘   │
│                                                     │
│  ┌── RESULTS ────────────────────────────────────┐  │
│  │  OCR Extracted Text panel                    │   │
│  │  Score Card: X / Y marks · Z% · Grade        │   │
│  │  Method Breakdown bar chart (recharts)        │   │
│  │  Comparison Table (all 3 methods)             │   │
│  └──────────────────────────────────────────────┘   │
│                                                     │
│  ┌── COMPARISON TABLE ──────────────────────────┐   │
│  │ Method | Score | Semantic | Complexity       │   │
│  │ ROUGE  | Med   | No       | Low              │   │
│  │ TF-IDF | Med   | No       | Low              │   │
│  │ BERT   | High  | Yes ★    | High             │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

#### Full `App.jsx` code:

```jsx
import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import axios from 'axios'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'

const API_BASE = 'http://localhost:8000'

const GRADE_COLORS = {
  'O (Outstanding)': '#22c55e',
  'A+ (Excellent)': '#84cc16',
  'A (Good)': '#eab308',
  'B (Average)': '#f97316',
  'C (Below Average)': '#ef4444',
  'F (Insufficient)': '#dc2626',
}

export default function App() {
  const [question, setQuestion] = useState('')
  const [modelAnswer, setModelAnswer] = useState('')
  const [maxMarks, setMaxMarks] = useState(10)
  const [uploadedImage, setUploadedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [typedAnswer, setTypedAnswer] = useState('')
  const [inputMode, setInputMode] = useState('image') // 'image' | 'text'
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [weights, setWeights] = useState({ rouge: 25, tfidf: 25, bert: 50 })

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0]
    if (file) {
      setUploadedImage(file)
      setImagePreview(URL.createObjectURL(file))
      setError(null)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png'] },
    maxFiles: 1
  })

  const handleGrade = async () => {
    if (!modelAnswer.trim()) {
      setError('Please enter the model answer.')
      return
    }
    if (inputMode === 'image' && !uploadedImage) {
      setError('Please upload an answer image.')
      return
    }
    if (inputMode === 'text' && !typedAnswer.trim()) {
      setError('Please type the student answer.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const normalizedWeights = {
        rouge: weights.rouge / 100,
        tfidf: weights.tfidf / 100,
        bert: weights.bert / 100,
      }

      let response
      if (inputMode === 'image') {
        const formData = new FormData()
        formData.append('image', uploadedImage)
        formData.append('model_answer', modelAnswer)
        formData.append('max_marks', maxMarks)
        formData.append('question', question)
        formData.append('rouge_weight', normalizedWeights.rouge)
        formData.append('tfidf_weight', normalizedWeights.tfidf)
        formData.append('bert_weight', normalizedWeights.bert)

        response = await axios.post(`${API_BASE}/api/grade`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      } else {
        const formData = new FormData()
        formData.append('student_answer', typedAnswer)
        formData.append('model_answer', modelAnswer)
        formData.append('max_marks', maxMarks)
        formData.append('question', question)

        response = await axios.post(`${API_BASE}/api/grade-text`, formData)
      }

      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const chartData = result ? [
    { name: 'ROUGE-L', score: result.scoring.rouge_l_score * 100, color: '#60a5fa' },
    { name: 'TF-IDF', score: result.scoring.tfidf_score * 100, color: '#a78bfa' },
    { name: 'BERT', score: result.scoring.bert_score * 100, color: '#fbbf24' },
    { name: 'Weighted', score: result.scoring.weighted_similarity * 100, color: '#34d399' },
  ] : []

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-amber-400 tracking-tight">
              🎓 AutoGrade AI
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Intelligent Auto-Grading · OCR + NLP + Deep Learning · M.Tech Seminar Demo
            </p>
          </div>
          <div className="hidden md:flex gap-2 text-xs">
            <span className="px-2 py-1 bg-blue-900/40 text-blue-300 rounded">ROUGE-L</span>
            <span className="px-2 py-1 bg-purple-900/40 text-purple-300 rounded">TF-IDF</span>
            <span className="px-2 py-1 bg-amber-900/40 text-amber-300 rounded font-semibold">BERT ★</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">

        {/* STEP 1: Setup */}
        <section className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Step 1 — Question Setup
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4 md:col-span-2">
              <input
                type="text"
                placeholder="Question (optional — for display only)"
                value={question}
                onChange={e => setQuestion(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="md:col-span-2">
              <textarea
                placeholder="Model Answer (correct reference answer) *"
                value={modelAnswer}
                onChange={e => setModelAnswer(e.target.value)}
                rows={4}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Max Marks *</label>
              <input
                type="number"
                min="1"
                max="100"
                value={maxMarks}
                onChange={e => setMaxMarks(Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">
                Scoring Weights — ROUGE: {weights.rouge}% · TF-IDF: {weights.tfidf}% · BERT: {weights.bert}%
              </label>
              <div className="space-y-1">
                {['rouge', 'tfidf', 'bert'].map(method => (
                  <div key={method} className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-12 capitalize">{method}</span>
                    <input
                      type="range" min="0" max="100"
                      value={weights[method]}
                      onChange={e => setWeights(w => ({ ...w, [method]: Number(e.target.value) }))}
                      className="flex-1 accent-amber-400"
                    />
                    <span className="text-xs text-amber-400 w-8 text-right">{weights[method]}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* STEP 2: Upload */}
        <section className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Step 2 — Student Answer
          </h2>

          {/* Mode toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setInputMode('image')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                inputMode === 'image'
                  ? 'bg-amber-500 text-gray-900'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              📷 Upload Image
            </button>
            <button
              onClick={() => setInputMode('text')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                inputMode === 'text'
                  ? 'bg-amber-500 text-gray-900'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              ⌨️ Type Answer
            </button>
          </div>

          {inputMode === 'image' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-amber-400 bg-amber-900/20'
                    : 'border-gray-700 hover:border-gray-500'
                }`}
              >
                <input {...getInputProps()} />
                <div className="text-4xl mb-3">📝</div>
                <p className="text-sm text-gray-400">
                  {isDragActive
                    ? 'Drop the image here...'
                    : 'Drag & drop handwritten answer image'}
                </p>
                <p className="text-xs text-gray-600 mt-1">JPG, PNG supported</p>
              </div>
              {imagePreview && (
                <div className="rounded-xl overflow-hidden border border-gray-700">
                  <img
                    src={imagePreview}
                    alt="Uploaded answer"
                    className="w-full h-full object-contain bg-white"
                  />
                </div>
              )}
            </div>
          ) : (
            <textarea
              placeholder="Type student's answer here..."
              value={typedAnswer}
              onChange={e => setTypedAnswer(e.target.value)}
              rows={5}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-amber-500 resize-none"
            />
          )}

          {error && (
            <div className="mt-3 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleGrade}
            disabled={loading}
            className="mt-4 w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:bg-gray-700 disabled:text-gray-500 text-gray-900 font-bold rounded-xl transition-colors text-sm"
          >
            {loading ? '⏳ Grading... (BERT loading may take a moment)' : '🚀 Grade Answer →'}
          </button>
        </section>

        {/* RESULTS */}
        {result && result.success && (
          <>
            {/* OCR Result */}
            <section className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                OCR Extracted Text
              </h2>
              <div className="flex gap-4 mb-3 text-xs">
                <span className="text-gray-500">
                  Confidence: <span className="text-blue-400 font-semibold">{result.ocr.confidence}%</span>
                </span>
                <span className="text-gray-500">
                  Words: <span className="text-blue-400 font-semibold">{result.ocr.word_count}</span>
                </span>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-300 font-mono leading-relaxed">
                {result.ocr.extracted_text || <span className="text-gray-500 italic">No text extracted</span>}
              </div>
            </section>

            {/* Score Card */}
            <section className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Final Result
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-amber-400">
                    {result.scoring.final_marks}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">out of {result.scoring.max_marks}</div>
                  <div className="text-xs text-gray-400 mt-0.5">Final Marks</div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-blue-400">
                    {result.scoring.percentage}%
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Similarity</div>
                  <div className="text-xs text-gray-400 mt-0.5">Weighted Score</div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-purple-400">
                    {(result.scoring.bert_score * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-500 mt-1">BERT Semantic</div>
                  <div className="text-xs text-gray-400 mt-0.5">Deep Learning Score</div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 text-center">
                  <div
                    className="text-lg font-bold mt-1"
                    style={{ color: GRADE_COLORS[result.scoring.grade] || '#fff' }}
                  >
                    {result.scoring.grade.split(' ')[0]}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {result.scoring.grade.split(' ').slice(1).join(' ')}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">Grade</div>
                </div>
              </div>
            </section>

            {/* Chart */}
            <section className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Method Comparison (Similarity Scores %)
              </h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                    labelStyle={{ color: '#f9fafb' }}
                    formatter={(val) => [`${val.toFixed(1)}%`, 'Score']}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </section>

            {/* Comparison Table */}
            <section className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Research Comparison — NLP Methods
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-2 px-3 text-gray-400 font-medium">Method</th>
                      <th className="text-left py-2 px-3 text-gray-400 font-medium">Your Score</th>
                      <th className="text-left py-2 px-3 text-gray-400 font-medium">Type</th>
                      <th className="text-left py-2 px-3 text-gray-400 font-medium">Semantic?</th>
                      <th className="text-left py-2 px-3 text-gray-400 font-medium">Complexity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      {
                        method: 'ROUGE-L',
                        score: (result.scoring.rouge_l_score * 100).toFixed(1) + '%',
                        type: 'Lexical / Statistical',
                        semantic: '❌ No',
                        complexity: '🟢 Low',
                        color: '#60a5fa'
                      },
                      {
                        method: 'TF-IDF Cosine',
                        score: (result.scoring.tfidf_score * 100).toFixed(1) + '%',
                        type: 'Statistical',
                        semantic: '❌ No',
                        complexity: '🟢 Low',
                        color: '#a78bfa'
                      },
                      {
                        method: 'BERT (Sentence-T)',
                        score: (result.scoring.bert_score * 100).toFixed(1) + '%',
                        type: 'Deep Learning',
                        semantic: '✅ Yes',
                        complexity: '🔴 High',
                        color: '#fbbf24',
                        best: true
                      },
                    ].map(row => (
                      <tr
                        key={row.method}
                        className={`border-b border-gray-800 ${row.best ? 'bg-amber-900/10' : ''}`}
                      >
                        <td className="py-3 px-3 font-medium" style={{ color: row.color }}>
                          {row.method} {row.best && '★'}
                        </td>
                        <td className="py-3 px-3 text-gray-200 font-semibold">{row.score}</td>
                        <td className="py-3 px-3 text-gray-400">{row.type}</td>
                        <td className="py-3 px-3">{row.semantic}</td>
                        <td className="py-3 px-3">{row.complexity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                ★ BERT gets the highest weight ({weights.bert}%) because it understands semantic meaning, not just keyword overlap.
              </p>
            </section>
          </>
        )}

        {result && !result.success && (
          <div className="p-4 bg-red-900/30 border border-red-800 rounded-xl text-red-400 text-sm">
            <strong>OCR Error:</strong> {result.error}
          </div>
        )}

      </main>
    </div>
  )
}
```

---

## 🚀 SETUP & RUN COMMANDS

### Backend Setup:
```bash
# Create virtual environment
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install system Tesseract (Ubuntu/Debian)
sudo apt-get install tesseract-ocr

# Install system Tesseract (macOS)
brew install tesseract

# Install Python packages
pip install -r requirements.txt

# Start FastAPI server
python main.py
# → Runs at http://localhost:8000
# → API docs at http://localhost:8000/docs
```

### Frontend Setup:
```bash
cd frontend
npm install
npm run dev
# → Runs at http://localhost:5173
```

---

## 🎯 FEATURES TO IMPLEMENT (Checklist)

- [x] Image upload with drag-and-drop (react-dropzone)
- [x] Image preview after upload
- [x] Text input mode as alternative to image (for demo)
- [x] OCR extraction with confidence score display
- [x] ROUGE-L scoring
- [x] TF-IDF cosine similarity scoring
- [x] BERT semantic similarity (sentence-transformers)
- [x] Weighted score aggregation with adjustable sliders
- [x] Grade assignment (O/A+/A/B/C/F)
- [x] Bar chart (recharts) showing all 3 method scores
- [x] Research comparison table
- [x] Dark theme UI
- [x] FastAPI with CORS for local development
- [x] Error handling (bad image, empty text, API down)
- [ ] BONUS: Export result as PDF
- [ ] BONUS: Batch grading (multiple images)
- [ ] BONUS: Save results to local JSON file

---

## 🔑 KEY NOTES FOR CURSOR

1. **BERT model downloads ~90MB on first run** — show a loading spinner and message "BERT model loading..."
2. **Tesseract must be installed system-wide** — add clear error message if not found
3. **CORS is enabled only for localhost:5173** — change if deploying
4. **All weights should normalize to 1.0** — the backend handles this automatically
5. **Use `inputMode === 'text'` for demo** if Tesseract is not installed on the seminar machine
6. The `/api/grade-text` endpoint works without any OCR — perfect for quick demos

---

## 📊 SAMPLE TEST DATA (For Demo)

**Question:** What is photosynthesis?

**Model Answer:**
"Photosynthesis is the process by which green plants and other organisms use sunlight, water, and carbon dioxide to produce oxygen and energy in the form of glucose. This process occurs in the chloroplasts of plant cells."

**Student Answer (typed):**
"Photosynthesis is how plants make food using sunlight and CO2. The process happens in chloroplasts and produces glucose and oxygen."

**Expected:** ROUGE ~0.35 | TF-IDF ~0.45 | BERT ~0.72 | Final ≈ 60%

---

## 🎓 SEMINAR TALKING POINTS (Auto-generated)

The system demonstrates a clear progression from traditional to deep learning methods:
- **ROUGE-L** only checks if the same words appear in sequence (surface matching)
- **TF-IDF** uses statistical term frequency but still has no language understanding
- **BERT** (via Sentence-Transformers) encodes both the student and model answer as semantic vectors — synonyms, paraphrases, and conceptual equivalence are all captured
- The weighted ensemble of all three methods is the research contribution: combining lexical precision with semantic richness
