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

- Setup documented in [`WINDOWS_SETUP.md`](../WINDOWS_SETUP.md)  
- Frozen dependencies in [`backend/requirements-lock.txt`](../backend/requirements-lock.txt)  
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
