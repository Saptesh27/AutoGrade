# Chapter 01 — Introduction

## 1.1 Overview

The **Intelligent Auto-Grading System** is a web-based application that automatically evaluates handwritten descriptive student answers. The system accepts a handwritten answer image (or typed text for demo), extracts text using OCR, compares it with a teacher-provided model answer, and returns a final score with a detailed method-wise breakdown.

The project implements and combines **three NLP scoring methods**:

1. **ROUGE-L** — lexical/surface text matching  
2. **TF-IDF Cosine Similarity** — statistical term similarity  
3. **BERT (Sentence-Transformers)** — deep semantic similarity (primary method)

A **React + Vite** frontend provides an interactive interface where teachers enter the model answer, max marks, and scoring weights. Students upload handwritten images or type answers. The system displays OCR output, final marks, percentage, grade, comparison chart, and grade scale.

**Important:** This project does **not** train a custom model on a stored dataset. It uses pretrained models (Tesseract, Sentence-Transformers) and compares each student answer with the teacher’s model answer at runtime.

**Code files:**
- Backend API: [`backend/main.py`](../backend/main.py)
- OCR: [`backend/ocr_engine.py`](../backend/ocr_engine.py)
- Scoring: [`backend/nlp_scorer.py`](../backend/nlp_scorer.py)
- Frontend UI: [`frontend/src/App.jsx`](../frontend/src/App.jsx)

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
- Document Windows setup from scratch ([`WINDOWS_SETUP.md`](../WINDOWS_SETUP.md))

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
