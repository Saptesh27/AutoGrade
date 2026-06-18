# Intelligent Auto-Grading System — Full Project Report

> MCA Research Project Report (Markdown)  
> Adapted for: **Handwritten Descriptive Answer Auto-Grading using OCR and Deep Learning NLP**

---

## Code File Map (Quick Reference)

| Common Name | This Project File |
|-------------|-------------------|
| `app.py` | `backend/main.py` |
| `predictor.py` | `backend/nlp_scorer.py` |
| OCR module | `backend/ocr_engine.py` |
| Frontend UI | `frontend/src/App.jsx` |

---

# Title Page

## A Research Project Report on

# **INTELLIGENT AUTO-GRADING SYSTEM FOR HANDWRITTEN DESCRIPTIVE ANSWERS USING OCR AND DEEP LEARNING NLP**

Submitted to  
**Savitribai Phule Pune University**

In Partial Fulfilment of the Requirement for Award of the Degree of

## **MASTER IN COMPUTER APPLICATION (MCA)**

Submitted by  
**[YOUR NAME]**  
MCA

Under the Guidance of  
**[GUIDE NAME]**

**[COLLEGE / INSTITUTE NAME]**  
(Academic Year 2025–2026)

---

# Declaration

I, **[Your Name]** (PRN: _____________), (SEAT NO: _____________) hereby declare that the Research Project Report titled: **"INTELLIGENT AUTO-GRADING SYSTEM FOR HANDWRITTEN DESCRIPTIVE ANSWERS USING OCR AND DEEP LEARNING NLP"** submitted to Savitribai Phule Pune University, in partial fulfilment of the requirements for the award of the **Master in Computer Application (MCA)** degree, is a result of my own research work and original effort.

This report has not been submitted to any other University or Institution for the award of any degree, diploma, or certificate.

All information collected from external sources has been duly acknowledged and referenced.

**Date:** ___________________  
**Place:** __________________

**Signature of Student**  
**Name:** _______________________

---

# Certificate

This is to certify that the research project report entitled **"INTELLIGENT AUTO-GRADING SYSTEM FOR HANDWRITTEN DESCRIPTIVE ANSWERS USING OCR AND DEEP LEARNING NLP"** submitted by **[Your Name]** in partial fulfilment of the requirements for the award of the degree of **Master in Computer Application (MCA)** is a record of bonafide work carried out under my supervision and guidance.

**Date:** ___________________  
**Place:** __________________

**Signature of Guide**  
**Name:** _______________________  
**Designation:** _______________________

---

# Acknowledgement

I would like to express my sincere gratitude to my project guide **[Guide Name]** for valuable guidance, continuous support, and encouragement throughout this research work.

I am thankful to the Principal, HOD, and faculty members of **[Department Name]** for providing the necessary resources and academic environment to complete this project.

I also thank my classmates and family for their motivation and support during the development of this Intelligent Auto-Grading System.

**[Your Name]**

---

# Abstract

Evaluation of descriptive answers is an important but time-consuming task in education. Manual checking becomes difficult when answers are handwritten, lengthy, and expressed in different wording. This project presents an **Intelligent Auto-Grading System** that accepts a student's handwritten answer image or typed answer, extracts text using OCR, and compares it with a teacher-provided model answer using three NLP techniques: **ROUGE-L**, **TF-IDF Cosine Similarity**, and **BERT-based semantic similarity**.

The system is implemented as a full-stack web application with a **FastAPI** backend and **React** frontend. OCR is performed using **Tesseract** with OpenCV preprocessing and **EasyOCR** fallback for handwriting. Semantic scoring uses the pretrained **Sentence-Transformer** model `all-MiniLM-L6-v2`. Final marks are calculated using a weighted ensemble (default: 25% ROUGE, 25% TF-IDF, 50% BERT). The system also assigns a letter grade (O, A+, A, B, C, F) and displays a method-wise comparison chart.

Unlike traditional machine learning projects, this system does **not** require a separate training dataset. It performs runtime comparison between the student answer and model answer entered by the teacher. The project demonstrates how lexical, statistical, and deep learning methods can be combined for transparent and explainable auto-grading of descriptive answers.

**Keywords:** Auto-Grading, OCR, Tesseract, ROUGE-L, TF-IDF, BERT, Sentence-Transformers, FastAPI, React, NLP, Deep Learning

---

# Table of Contents

| Sr. No. | Title of Chapter | Page No. |
|---------|------------------|----------|
| | Abstract | iii |
| | Acknowledgement | iv |
| | Certificate | v |
| 01 | Introduction | 1 |
| | 1.1 Overview |
| | 1.2 Motivation |
| | 1.3 Problem Definition and Objectives |
| | 1.4 Project Scope |
| 02 | Literature Survey | 8 |
| 03 | System Analysis | 10 |
| | 3.1 Existing System |
| | 3.2 Proposed System |
| | 3.3 Feasibility Study |
| | 3.4 Functional Requirements |
| | 3.5 Non-Functional Requirements |
| 04 | System Design | 14 |
| | 4.1 Use Case Diagram |
| | 4.2 System Architecture |
| | 4.3 Data Flow Diagrams |
| | 4.4 Data Model |
| | 4.5 API Endpoints |
| 05 | Implementation | 18 |
| | 5.1 Overview of Project Modules |
| | 5.2 Tools and Technologies Used |
| | 5.3 Algorithm Details |
| 06 | Testing | 20 |
| 07 | Results and Screenshots | 22 |
| 08 | Conclusions | 24 |
| | 8.1 Future Scope |
| | References | 26 |

## List of Tables

| Table | Description | Page No. |
|-------|-------------|----------|
| 3.1 | Functional Requirements | 12 |
| 3.2 | Non-Functional Requirements | 13 |
| 5.1 | Tools and Technologies | 18 |
| 6.1 | Testing Strategy | 20 |
| 6.2 | Test Cases | 20 |
| 6.3 | Method Evaluation Results (Sample) | 21 |
| 7.1 | Grade Scale Mapping | 22 |

## List of Figures

| Figure | Illustration |
|--------|--------------|
| 4.1 | Use Case Diagram |
| 4.2 | System Architecture Diagram |
| 4.3 | Data Flow Diagram |
| 7.1 | UI Screenshots |

---

# Chapter 01 — Introduction

## 1.1 Overview

The **Intelligent Auto-Grading System for Handwritten Descriptive Answers** is an intelligent education assistance system that evaluates student answers against a teacher-provided model answer. The system implements and compares three NLP approaches — **ROUGE-L (lexical)**, **TF-IDF Cosine Similarity (statistical)**, and **BERT Sentence-Transformers (semantic)** — for answer similarity scoring.

The project does not use a fixed offline training dataset. Instead, for each grading request, the system compares:

- **Student answer** — extracted from handwritten image using OCR, or entered as typed text  
- **Model answer** — entered by the teacher in the web interface  

A **React + Vite** web application provides an interactive interface where users upload handwritten answer images or type answers. The system runs OCR extraction, computes all three similarity scores, applies configurable weights, and displays final marks, percentage, grade, OCR confidence, and a comparison dashboard.

OCR is performed using **Tesseract** with **OpenCV** image preprocessing. For difficult handwriting, an **EasyOCR** fallback is used. Semantic similarity uses the pretrained model **`all-MiniLM-L6-v2`** from Sentence-Transformers.

This project demonstrates the practical application of **OCR**, **Natural Language Processing**, and **Deep Learning** in the domain of automated descriptive answer evaluation for seminar and academic demonstration purposes.

**Code files:**
- Backend API: `backend/main.py`
- OCR: `backend/ocr_engine.py`
- Scoring: `backend/nlp_scorer.py`
- Frontend UI: `frontend/src/App.jsx`

---

## 1.2 Motivation

Manual evaluation of descriptive answers is:

- Time-consuming for teachers  
- Subjective and inconsistent across evaluators  
- Difficult to scale for large batches of students  

Automated grading can:

- Reduce teacher workload for preliminary evaluation  
- Provide transparent, repeatable scoring with method-wise breakdown  
- Support seminar/demo use cases for NLP and deep learning in education  
- Show progression from traditional (ROUGE, TF-IDF) to semantic (BERT) methods  

Handwritten answer sheets add complexity because text must first be extracted reliably from images. This project combines **OCR + NLP ensemble scoring** in one pipeline.

---

## 1.3 Problem Definition and Objectives

### Problem Definition

Given a student’s handwritten answer (image or text) and a teacher’s model answer, automatically:

1. Extract text from the image (if applicable)  
2. Compute similarity using multiple NLP techniques  
3. Produce weighted final marks out of max marks  
4. Assign a letter grade with full transparency  

### Primary Objectives

1. Build an end-to-end pipeline from image upload to final grade  
2. Implement OCR preprocessing and text extraction for handwritten images  
3. Implement ROUGE-L, TF-IDF, and BERT-based semantic scoring  
4. Combine scores using configurable weights (default: 25% / 25% / 50%)  
5. Develop a modern web UI with loading states, results dashboard, and grade scale  
6. Provide a text-only grading mode for demo without OCR  

### Secondary Objectives

- Auto-detect Tesseract on Windows  
- Use EasyOCR fallback for difficult handwriting  
- Freeze dependencies for reproducible setup (`requirements-lock.txt`)  
- Document Windows setup from scratch (`WINDOWS_SETUP.md`)

---

## 1.4 Project Scope

### In Scope

- Handwritten answer grading via image upload (JPG/PNG)  
- Typed answer grading (no OCR)  
- OCR with confidence and word count  
- Three-method NLP comparison + weighted final score  
- Grade mapping (O, A+, A, B, C, F)  
- Interactive UI with charts and grade scale  
- FastAPI backend + React frontend  

### Out of Scope

- Training a custom grading model on a large labeled dataset  
- Multi-subject rubric-based marking (e.g., diagram marks, handwriting marks)  
- Database storage of student records  
- Multi-language OCR (English-focused)  
- Production deployment with authentication and role management  

### Target Users

- Teachers evaluating descriptive answers  
- Students submitting handwritten responses  
- MCA seminar/demo audiences for NLP and deep learning in education  

---

# Chapter 02 — Literature Survey

Automated answer evaluation has been studied using rule-based systems, statistical NLP, and deep learning. Key related work:

| S.No | Author / Source | Method | Findings |
|------|-----------------|--------|----------|
| 1 | Lin (2004) — ROUGE | Lexical overlap (ROUGE-L) | Widely used for text similarity and summarization evaluation |
| 2 | Salton & McGill — Vector Space Model | TF-IDF + Cosine Similarity | Effective for keyword-based document similarity |
| 3 | Devlin et al. (2019) — BERT | Transformer embeddings | Captures semantic meaning beyond exact word match |
| 4 | Reimers & Gurevych — Sentence-BERT | Sentence embeddings | Efficient semantic similarity for sentence pairs |
| 5 | Smith (2007) — Tesseract OCR | Optical Character Recognition | Open-source OCR for printed and some handwritten text |
| 6 | EasyOCR | Deep learning OCR | Better on some handwritten/cursive inputs |
| 7 | FastAPI / React stacks | Modern web APIs + SPA | Fast development for demo and research projects |

## Gap Addressed by This Project

Most academic grading demos use **only one** similarity method (either lexical or semantic). This project:

- Combines **ROUGE-L + TF-IDF + BERT** in a weighted ensemble  
- Shows **per-method scores** side by side in the UI  
- Handles **handwritten input** via OCR pipeline  
- Provides a **full-stack deployable demo** (not just notebook-level code)  

## Dataset Note

This project does **not** use a fixed training dataset. At runtime it compares:

- **Student answer** (from OCR or typed input)  
- **Teacher model answer** (entered in UI)  

Sample test images can be kept in `backend/sample_answers/` for demonstration only.

---

# Chapter 03 — System Analysis

## 3.1 Existing System

Traditional answer evaluation methods include:

1. **Manual Teacher Checking** — Accurate but slow and subjective  
2. **MCQ Auto-Grading** — Works only for objective questions, not descriptive answers  
3. **Keyword Matching Scripts** — Simple word overlap; misses paraphrases and semantics  
4. **Single-Method NLP Tools** — Use only TF-IDF or only embeddings without ensemble transparency  

### Limitations of Existing Systems

- No unified OCR + NLP pipeline for handwritten descriptive answers  
- No side-by-side comparison of lexical vs semantic methods  
- Poor handling of paraphrased but correct answers  
- No interactive dashboard for teachers  

---

## 3.2 Proposed System

The proposed system workflow:

```
Teacher Setup (Model Answer + Max Marks + Weights)
        ↓
Student Answer (Image Upload OR Typed Text)
        ↓
OCR Extraction (if image)  →  backend/ocr_engine.py
        ↓
NLP Scoring (ROUGE + TF-IDF + BERT)  →  backend/nlp_scorer.py
        ↓
Weighted Final Marks + Grade  →  backend/main.py
        ↓
Results Dashboard  →  frontend/src/App.jsx
```

### Key Features

| Feature | Description |
|---------|-------------|
| Dual Input Mode | Image upload or typed text |
| OCR Pipeline | OpenCV preprocessing + Tesseract + EasyOCR fallback |
| Triple NLP Scoring | ROUGE-L, TF-IDF, BERT semantic similarity |
| Weighted Ensemble | Adjustable sliders; auto-normalized weights |
| Grade Mapping | O, A+, A, B, C, F based on similarity bands |
| Visual Analytics | Bar chart of all method scores |
| API Documentation | FastAPI auto Swagger at `/docs` |

---

## 3.3 Feasibility Study

### Technical Feasibility — YES

- Python ecosystem: FastAPI, OpenCV, Tesseract, sentence-transformers  
- Frontend: React, Vite, Tailwind, Recharts  
- Pretrained BERT model downloads on first run (~90MB)  
- Tested on Windows with Python 3.10  

### Economic Feasibility — YES

- All core tools are open-source  
- No licensing cost for academic use  
- Standard laptop with 8GB+ RAM sufficient  

### Operational Feasibility — YES

- Setup documented in `WINDOWS_SETUP.md`  
- Frozen dependencies in `backend/requirements-lock.txt`  
- Backend: `python main.py` → `http://localhost:8000`  
- Frontend: `npm run dev` → `http://localhost:5173`  

### Schedule Feasibility (Typical)

| Phase | Duration |
|-------|----------|
| Backend API + OCR | 1–2 days |
| NLP scoring module | 1–2 days |
| Frontend UI | 1–2 days |
| Testing + documentation | 1–2 days |

---

## 3.4 Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | System shall accept handwritten image (JPG/PNG) | High |
| FR-02 | System shall accept typed student answer (demo mode) | High |
| FR-03 | System shall extract text using OCR from images | High |
| FR-04 | System shall compute ROUGE-L score | High |
| FR-05 | System shall compute TF-IDF cosine score | High |
| FR-06 | System shall compute BERT semantic score | High |
| FR-07 | System shall return weighted final marks | High |
| FR-08 | System shall assign letter grade | High |
| FR-09 | System shall show OCR confidence and word count | Medium |
| FR-10 | System shall allow adjustable scoring weights | Medium |
| FR-11 | System shall show method comparison chart | Medium |
| FR-12 | System shall show grade scale table | Medium |
| FR-13 | System shall reset student answer and hide results | Medium |
| FR-14 | System shall handle API errors gracefully | High |

---

## 3.5 Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-01 | Response time | < 30s first run (BERT load), faster after |
| NFR-02 | Usability | Simple 2-step UI (setup + answer) |
| NFR-03 | Maintainability | Modular backend files |
| NFR-04 | Reproducibility | `requirements-lock.txt` + venv |
| NFR-05 | Portability | Windows (primary), cross-platform possible |
| NFR-06 | Reliability | Clear errors if Tesseract/backend missing |
| NFR-07 | Transparency | Show all 3 method scores, not only final |

---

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

---

# Chapter 05 — Implementation

## 5.1 Overview of Project Modules

| Module | File | Responsibility |
|--------|------|----------------|
| API Server | `backend/main.py` | FastAPI app, CORS, endpoints, request validation |
| OCR Engine | `backend/ocr_engine.py` | Image preprocessing, Tesseract/EasyOCR text extraction |
| NLP Scorer | `backend/nlp_scorer.py` | ROUGE-L, TF-IDF, BERT scoring, grade mapping |
| Frontend UI | `frontend/src/App.jsx` | Forms, API calls, charts, loader, results |
| Dependencies | `backend/requirements.txt` | Pinned Python packages |
| Lock File | `backend/requirements-lock.txt` | Frozen exact versions |
| Setup Guide | `WINDOWS_SETUP.md` | Windows install from scratch |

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

---

# Chapter 06 — Testing

## 6.1 Testing Strategy

| Test Type | Method | Status |
|-----------|--------|--------|
| Unit Testing | OCR and scoring functions via Python scripts | Done |
| Integration Testing | Frontend → FastAPI → OCR → NLP pipeline | Done |
| API Testing | `/api/grade` and `/api/grade-text` via Swagger `/docs` | Done |
| UI Testing | Manual testing in browser (`localhost:5173`) | Done |
| Error Testing | Missing image, empty text, backend down | Done |

---

## 6.2 Test Cases

| No. | Scenario | Input | Expected |
|-----|----------|-------|----------|
| 1 | Typed answer demo | Student + model answer about photosynthesis | Success JSON with all 3 scores |
| 2 | Image upload | Handwritten answer image + model answer | OCR text + grading result |
| 3 | Missing model answer | Empty model answer field | Frontend validation error |
| 4 | Missing student image | Image mode without upload | Frontend validation error |
| 5 | Invalid file type | Non-image file | Backend 400 error |
| 6 | Backend offline | API call while server stopped | Frontend error message |
| 7 | Reset answer | Click Reset Answer | Clears input and hides results |
| 8 | Weight sliders | Change ROUGE/TF-IDF/BERT weights | Backend normalizes and recalculates |

---

## 6.3 Sample Demo Data

**Question:** What is photosynthesis?

**Model Answer:**  
"Photosynthesis is the process by which green plants and other organisms use sunlight, water, and carbon dioxide to produce oxygen and energy in the form of glucose. This process occurs in the chloroplasts of plant cells."

**Student Answer (typed):**  
"Photosynthesis is how plants make food using sunlight and CO2. The process happens in chloroplasts and produces glucose and oxygen."

**Expected behavior:** BERT score higher than ROUGE/TF-IDF due to semantic paraphrase matching.

---

## 6.3 Model Evaluation Results (Sample Demo)

The following table shows sample evaluation results for the photosynthesis demo question (typed answer mode, max marks = 10, default weights 25/25/50):

| Method | Score (Similarity) | Type | Semantic Understanding |
|--------|-------------------|------|------------------------|
| ROUGE-L | ~35% | Lexical / Sequence | No |
| TF-IDF Cosine | ~45% | Statistical | No |
| BERT (Sentence-T) | ~72% | Deep Learning | Yes |
| **Weighted Final** | **~58%** | Ensemble | Yes (BERT weighted highest) |

**Sample Final Output:**
- Final Marks: **~5.8 / 10**
- Percentage: **~58%**
- Grade: **A (Good)**

**Overall Finding:** BERT performs best for paraphrased answers because it captures meaning even when exact words differ. ROUGE and TF-IDF are useful for keyword overlap but score lower on semantically correct but differently worded answers.

---

## 6.4 Validation Techniques

- Weight normalization (weights always sum to 1.0)  
- OCR confidence threshold filtering  
- Multiple OCR candidate selection for handwriting  
- Error handling with HTTP status codes (400, 500)  
- CORS enabled for local frontend development  

---

## 6.5 Known Limitations (Testing Observations)

- Handwritten OCR accuracy depends on image quality, ink color, and paper lines  
- First BERT model load takes longer (~90MB download)  
- No persistent storage of grading history  
- English-focused OCR and NLP processing  

---

# Chapter 07 — Results and Screenshots

## 7.1 System Screenshots (Placeholders)

Add your actual screenshots in this section when preparing the final report PDF.

| Figure | Description | Suggested File |
|--------|-------------|----------------|
| Fig 7.1 | Home page — Step 1 and Step 2 | `screenshots/01-home.png` |
| Fig 7.2 | Image upload with preview | `screenshots/02-upload.png` |
| Fig 7.3 | Grading loader (API calling) | `screenshots/03-loader.png` |
| Fig 7.4 | OCR extracted text panel | `screenshots/04-ocr.png` |
| Fig 7.5 | Final result cards (marks, %, grade) | `screenshots/05-result.png` |
| Fig 7.6 | Method comparison bar chart | `screenshots/06-chart.png` |
| Fig 7.7 | Grade scale table | `screenshots/07-grade-scale.png` |
| Fig 7.8 | FastAPI Swagger docs (`/docs`) | `screenshots/08-swagger.png` |

---

## 7.2 Sample Output (Text Mode)

**Input:**
- Max Marks: 10  
- Model Answer: Photosynthesis definition (full)  
- Student Answer: Paraphrased shorter answer  

**Output fields:**
- `rouge_l_score` — lexical overlap  
- `tfidf_score` — statistical similarity  
- `bert_score` — semantic similarity (usually highest for paraphrases)  
- `weighted_similarity` — combined score  
- `final_marks` — out of max marks  
- `grade` — letter grade (e.g., A, B)  

---

## 7.3 Sample Output (Image Mode)

**Test images available in project:**
- `avg.png` — handwritten notebook answer  
- `fullaccurate.png` — alternate handwriting sample  

**OCR observations:**
- OCR extracts partial/correct text from handwriting  
- BERT scoring still helps when wording differs but meaning is similar  
- Confidence % and word count shown in UI  

---

## 7.4 UI Features Demonstrated

- Amber/dark academic theme  
- Step-wise workflow (Setup → Answer → Results)  
- Loading overlay during API call  
- Reset Answer clears student input and hides results  
- Method comparison chart with yellow tooltip labels  
- Full grade scale (O to F) displayed  

---

## 7.5 API Response Example (Simplified)

```json
{
  "success": true,
  "question": "What is photosynthesis?",
  "ocr": {
    "extracted_text": "...",
    "confidence": 73.92,
    "word_count": 23
  },
  "model_answer": "...",
  "scoring": {
    "rouge_l_score": 0.35,
    "tfidf_score": 0.45,
    "bert_score": 0.72,
    "weighted_similarity": 0.58,
    "final_marks": 5.8,
    "max_marks": 10,
    "percentage": 58.0,
    "grade": "A (Good)"
  }
}
```

---

# Chapter 08 — Conclusions

## 8.0 Conclusion

This project successfully designed, implemented, and deployed a **Deep Learning Enhanced Intelligent Grading System** for handwritten descriptive answers. Using runtime comparison between student answers and teacher model answers, the system achieves transparent multi-method evaluation through ROUGE-L, TF-IDF, and BERT semantic similarity.

The **FastAPI + React** web application provides an accessible interface for answer upload, OCR extraction, scoring, and result visualization. The modular architecture separates concerns across API handling (`main.py`), OCR preprocessing (`ocr_engine.py`), NLP scoring (`nlp_scorer.py`), and frontend presentation (`App.jsx`).

The project demonstrates that for descriptive educational answers, **BERT-based semantic similarity** is more effective than ROUGE and TF-IDF when students write correct answers using different wording. However, **handwritten OCR accuracy** remains a challenge and depends on image quality, ink color, and handwriting style. The typed-text grading mode provides a reliable alternative for seminar demonstration.

**Disclaimer:** This system is intended for educational and research purposes only. It does not replace professional teacher evaluation. Users should always consult qualified educators for final marking decisions.

---

## 8.1 Future Scope

- **Better handwriting OCR** — fine-tuned models or TrOCR for cursive  
- **Spell correction layer** — post-OCR cleanup for science terms  
- **Rubric-based marking** — points for keywords, steps, diagrams  
- **Batch grading** — multiple answer images in one session  
- **Database backend** — store student results and history  
- **Teacher login** — authentication and class management  
- **PDF report export** — polished print layout  
- **Multi-language support** — Hindi/regional language answers  
- **Explainability (XAI)** — highlight which phrases matched model answer  
- **Cloud deployment** — Docker + AWS/Azure hosting  
- **Fine-tuned domain model** — train on subject-specific Q&A pairs  

---

# References

1. Lin, C. Y. (2004). ROUGE: A Package for Automatic Evaluation of Summaries. ACL Workshop on Text Summarization Branches Out.

2. Reimers, N., & Gurevych, I. (2019). Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks. EMNLP-IJCNLP 2019.

3. Devlin, J., et al. (2019). BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding. NAACL-HLT 2019.

4. Salton, G., & McGill, M. (1986). Introduction to Modern Information Retrieval. McGraw-Hill.

5. Smith, R. (2007). An Overview of the Tesseract OCR Engine. ICDAR 2007.

6. FastAPI Documentation: https://fastapi.tiangolo.com/

7. Sentence-Transformers Documentation: https://www.sbert.net/

8. OpenCV Documentation: https://docs.opencv.org/

9. React Documentation: https://react.dev/

10. Vite Documentation: https://vitejs.dev/

11. scikit-learn — TF-IDF and Metrics: https://scikit-learn.org/stable/

12. NLTK Documentation: https://www.nltk.org/

13. EasyOCR: https://github.com/JaidedAI/EasyOCR

14. Project setup guide: `WINDOWS_SETUP.md`

15. Project workflow explanation: `PROJECT_WORKFLOW_EXPLAINED.md`
