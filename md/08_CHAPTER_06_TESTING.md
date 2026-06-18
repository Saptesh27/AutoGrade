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
