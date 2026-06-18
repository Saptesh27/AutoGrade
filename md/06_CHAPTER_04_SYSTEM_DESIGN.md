# Chapter 04 — System Design

## 4.1 Use Case Diagram (Figure 4.1)

```mermaid
flowchart LR
    Teacher((Teacher))
    Student((Student))
    System[AutoGrade System]

    Teacher --> UC1[Enter Model Answer]
    Teacher --> UC2[Set Max Marks]
    Teacher --> UC3[Adjust Weights]
    Student --> UC4[Upload Handwritten Image]
    Student --> UC5[Type Answer Text]
    Teacher --> UC6[View Grading Results]
    System --> UC7[Run OCR]
    System --> UC8[Compute NLP Scores]
    System --> UC9[Assign Grade]
```

**Actors:** Teacher, Student (or demo user)  
**System:** AutoGrade AI Web Application  

---

## 4.2 System Architecture (Figure 4.2)

```mermaid
flowchart TB
    subgraph Frontend["Frontend (React + Vite)"]
        UI[App.jsx]
        Chart[Recharts Bar Chart]
        Dropzone[react-dropzone]
    end

    subgraph Backend["Backend (FastAPI)"]
        API[main.py]
        OCR[ocr_engine.py]
        NLP[nlp_scorer.py]
    end

    subgraph External["External / Pretrained"]
        Tesseract[Tesseract OCR]
        EasyOCR[EasyOCR Fallback]
        BERT[Sentence-Transformer all-MiniLM-L6-v2]
    end

    UI -->|HTTP POST| API
    API --> OCR
    OCR --> Tesseract
    OCR --> EasyOCR
    API --> NLP
    NLP --> BERT
    API -->|JSON Result| UI
```

**Layers:**
- **Presentation:** `frontend/src/App.jsx`
- **API:** `backend/main.py`
- **OCR Service:** `backend/ocr_engine.py`
- **Scoring Service:** `backend/nlp_scorer.py`

---

## 4.3 Data Flow Diagram (Figure 4.3)

### Level 0 (Context)

```mermaid
flowchart LR
    User[User] -->|Image + Model Answer| P0[AutoGrade System]
    P0 -->|Marks + Grade + Breakdown| User
```

### Level 1 (Main Process)

```mermaid
flowchart TD
    A[1.0 Receive Input] --> B{Image or Text?}
    B -->|Image| C[2.0 OCR Processing]
    B -->|Text| D[3.0 Use Typed Text]
    C --> E[4.0 NLP Scoring]
    D --> E
    E --> F[5.0 Weighted Aggregation]
    F --> G[6.0 Return Result JSON]
```

**Data stores:** No permanent database; all processing is in-memory per request.

---

## 4.4 Data Model

This project is **stateless** (no SQL database). Main data objects per request:

| Object | Fields |
|--------|--------|
| Grade Request | image/text, model_answer, max_marks, question, weights |
| OCR Result | extracted_text, ocr_confidence, word_count |
| Scoring Result | rouge_l_score, tfidf_score, bert_score, weighted_similarity, final_marks, grade |
| API Response | success, question, ocr, model_answer, scoring |

---

## 4.5 API Endpoints

| Method | Endpoint | Purpose | File |
|--------|----------|---------|------|
| GET | `/` | Health check | `backend/main.py` |
| POST | `/api/grade` | Image + model answer grading | `backend/main.py` |
| POST | `/api/grade-text` | Text-only grading (no OCR) | `backend/main.py` |
| GET | `/docs` | Swagger API documentation | FastAPI auto-generated |
