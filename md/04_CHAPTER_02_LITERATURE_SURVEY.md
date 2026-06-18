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

Sample test images can be kept in [`backend/sample_answers/`](../backend/sample_answers/) for demonstration only.
