# Chapter 05 — Implementation

## 5.1 Overview of Project Modules

| Module | File | Responsibility |
|--------|------|----------------|
| API Server | [`backend/main.py`](../backend/main.py) | FastAPI app, CORS, endpoints, request validation |
| OCR Engine | [`backend/ocr_engine.py`](../backend/ocr_engine.py) | Image preprocessing, Tesseract/EasyOCR text extraction |
| NLP Scorer | [`backend/nlp_scorer.py`](../backend/nlp_scorer.py) | ROUGE-L, TF-IDF, BERT scoring, grade mapping |
| Frontend UI | [`frontend/src/App.jsx`](../frontend/src/App.jsx) | Forms, API calls, charts, loader, results |
| Dependencies | [`backend/requirements.txt`](../backend/requirements.txt) | Pinned Python packages |
| Lock File | [`backend/requirements-lock.txt`](../backend/requirements-lock.txt) | Frozen exact versions |
| Setup Guide | [`WINDOWS_SETUP.md`](../WINDOWS_SETUP.md) | Windows install from scratch |

### File name mapping (for viva)

| Typical name | This project |
|--------------|--------------|
| `app.py` | `backend/main.py` |
| `predictor.py` | `backend/nlp_scorer.py` |
| OCR module | `backend/ocr_engine.py` |

---

## 5.2 Tools and Technologies Used

| Category | Technology | Purpose |
|----------|------------|---------|
| Language | Python 3.10 | Backend development |
| API Framework | FastAPI 0.111 | REST API + Swagger docs |
| Server | Uvicorn 0.29 | ASGI server |
| OCR | Tesseract + pytesseract | Text from images |
| OCR Fallback | EasyOCR | Handwriting improvement |
| Image Processing | OpenCV, Pillow | Preprocessing |
| Deep Learning NLP | sentence-transformers 2.7 | BERT semantic similarity |
| Lexical Scoring | rouge-score | ROUGE-L F1 |
| Statistical Scoring | scikit-learn | TF-IDF + cosine similarity |
| Text Processing | NLTK | Stopwords, lemmatization |
| Frontend | React 18 + Vite 5 | Single-page application |
| Styling | Tailwind CSS 3 | UI design |
| HTTP Client | Axios | Frontend → backend API |
| Charts | Recharts | Method comparison bar chart |
| Upload | react-dropzone | Drag-and-drop image upload |
| OS | Windows 10/11 | Primary deployment |

---

## 5.3 Algorithm Details

### 5.3.1 OCR Preprocessing Algorithm (`ocr_engine.py`)

1. Decode uploaded image bytes with OpenCV  
2. Upscale image for better stroke recognition  
3. Generate multiple OCR candidates:
   - Adaptive threshold pipeline  
   - Otsu threshold  
   - Blue-ink mask (for pen on ruled paper)  
   - Grayscale fallback  
4. Run Tesseract with multiple PSM modes  
5. Select best output using confidence + readability scoring  
6. If needed, run EasyOCR fallback for handwriting  

### 5.3.2 NLP Scoring Algorithm (`nlp_scorer.py`)

1. Preprocess text (lowercase, remove punctuation, stopwords, lemmatize)  
2. Compute **ROUGE-L** on raw text (sequence overlap)  
3. Compute **TF-IDF cosine** on cleaned text  
4. Compute **BERT similarity** using Sentence-Transformer embeddings  
5. Weighted combination:

```
weighted_similarity = (rouge × w1) + (tfidf × w2) + (bert × w3)
final_marks = weighted_similarity × max_marks
```

Default weights: ROUGE 25%, TF-IDF 25%, BERT 50%

### 5.3.3 Grade Mapping

| Similarity | Grade |
|------------|-------|
| ≥ 85% | O (Outstanding) |
| ≥ 70% | A+ (Excellent) |
| ≥ 55% | A (Good) |
| ≥ 40% | B (Average) |
| ≥ 25% | C (Below Average) |
| < 25% | F (Insufficient) |

### 5.3.4 API Flow (`main.py`)

**Image mode (`POST /api/grade`):**
1. Validate image type and size  
2. Call `extract_text(image_bytes)`  
3. Call `calculate_final_score(extracted_text, model_answer, max_marks, weights)`  
4. Return JSON with OCR + scoring breakdown  

**Text mode (`POST /api/grade-text`):**
1. Skip OCR  
2. Score typed student answer directly  
3. Return same response structure for UI consistency  
