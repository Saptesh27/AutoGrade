# AutoGrade Project Workflow (Simple Explanation)

This file is for explaining the project to a teacher in easy words.

---

## 1) What this project does

This project checks a student's handwritten answer and gives marks automatically.

It works in 4 simple stages:

1. Student uploads handwritten image (or types answer).
2. System reads text from image using OCR.
3. System compares student answer with teacher's model answer.
4. System gives final marks, percentage, and grade.

---

## 2) High-level workflow (step by step)

### Step A: User fills input in frontend

- Teacher enters:
  - Question (optional)
  - Model answer
  - Max marks
  - Weight sliders (ROUGE, TF-IDF, BERT)
- Student answer is given as:
  - Image upload, or
  - Typed text

Code file: `frontend/src/App.jsx`

---

### Step B: Frontend sends API request to backend

- If image mode: calls `POST /api/grade`
- If typed mode: calls `POST /api/grade-text`

Code file: `frontend/src/App.jsx`

---

### Step C: Backend receives request

Backend API is built using FastAPI.

Code file: `backend/main.py`

- `POST /api/grade`:
  - validates image
  - runs OCR
  - runs scoring
  - returns full result JSON
- `POST /api/grade-text`:
  - skips OCR
  - directly scores typed answer

---

### Step D: OCR (image to text)

- Image preprocessing is done (denoise, threshold, blue-ink handling, etc.)
- Tesseract OCR extracts text
- Confidence and word count are calculated

Code file: `backend/ocr_engine.py`

---

### Step E: NLP scoring

Student text and model answer are compared by 3 methods:

1. **ROUGE-L** (word overlap sequence match)
2. **TF-IDF Cosine** (statistical similarity)
3. **BERT/Sentence Transformer** (semantic meaning similarity)

Then weighted score is calculated:

`final_similarity = rouge*w1 + tfidf*w2 + bert*w3`

Marks and grade are generated from this final similarity.

Code file: `backend/nlp_scorer.py`

---

### Step F: Result shown in UI

Frontend displays:

- OCR extracted text
- Confidence and word count
- Final marks and percentage
- Grade
- Comparison chart
- Grade scale table

Code file: `frontend/src/App.jsx`

---

## 3) File map for teacher explanation

Use this quick map while presenting:

- `frontend/src/App.jsx`  
  Main UI + API calling + result display

- `backend/main.py`  
  Main backend API endpoints

- `backend/ocr_engine.py`  
  OCR logic (image -> text)

- `backend/nlp_scorer.py`  
  Similarity scoring + final grade logic

- `backend/requirements.txt`  
  Main Python dependencies (pinned)

- `backend/requirements-lock.txt`  
  Exact frozen dependency versions

- `WINDOWS_SETUP.md`  
  Full setup guide for Windows

---

## 4) If someone asks "Where is app.py / predictor.py?"

This project uses different filenames, but equivalent mapping is:

- Typical `app.py` -> `backend/main.py`
- Typical `predictor.py` -> `backend/nlp_scorer.py` (and partly `backend/ocr_engine.py`)

So prediction/scoring is split into OCR and NLP modules for clean architecture.

---

## 5) One-line demo script for viva

"We take handwritten answer image, convert it to text with OCR, compare it with model answer using ROUGE, TF-IDF, and BERT, combine scores using weights, and return final marks and grade with full transparency in UI."

