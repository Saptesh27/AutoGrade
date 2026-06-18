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
- [`avg.png`](../avg.png) — handwritten notebook answer  
- [`fullaccurate.png`](../fullaccurate.png) — alternate handwriting sample  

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
