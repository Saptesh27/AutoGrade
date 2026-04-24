import re
import string

import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from rouge_score import rouge_scorer
from sentence_transformers import SentenceTransformer, util
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


nltk.download("stopwords", quiet=True)
nltk.download("wordnet", quiet=True)
nltk.download("punkt", quiet=True)

print("Loading Sentence-Transformer model...")
BERT_MODEL = SentenceTransformer("all-MiniLM-L6-v2")
print("Model loaded successfully.")

lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words("english"))


def preprocess_text(text: str) -> str:
    """Clean and normalize text for NLP scoring."""
    text = text.lower()
    text = text.translate(str.maketrans("", "", string.punctuation))
    text = re.sub(r"\s+", " ", text).strip()
    tokens = text.split()
    tokens = [lemmatizer.lemmatize(t) for t in tokens if t not in stop_words]
    return " ".join(tokens)


def score_rouge_l(student_text: str, model_text: str) -> float:
    """Calculate ROUGE-L F1 score between student and model answer."""
    scorer = rouge_scorer.RougeScorer(["rougeL"], use_stemmer=True)
    scores = scorer.score(model_text, student_text)
    return round(scores["rougeL"].fmeasure, 4)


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
    """
    if not student_text.strip() or not model_text.strip():
        return 0.0

    emb_student = BERT_MODEL.encode(student_text, convert_to_tensor=True)
    emb_model = BERT_MODEL.encode(model_text, convert_to_tensor=True)
    similarity = util.cos_sim(emb_student, emb_model).item()
    similarity = max(0.0, min(1.0, similarity))
    return round(similarity, 4)


def calculate_final_score(
    student_raw: str, model_answer: str, max_marks: float, weights: dict | None = None
) -> dict:
    """
    Runs all 3 NLP methods and returns weighted final marks.
    """
    if weights is None:
        weights = {"rouge": 0.25, "tfidf": 0.25, "bert": 0.50}

    student_clean = preprocess_text(student_raw)
    model_clean = preprocess_text(model_answer)

    rouge = score_rouge_l(student_raw, model_answer)
    tfidf = score_tfidf(student_clean, model_clean)
    bert = score_bert(student_raw, model_answer)

    weighted_similarity = (
        rouge * weights["rouge"] + tfidf * weights["tfidf"] + bert * weights["bert"]
    )
    final_marks = round(weighted_similarity * max_marks, 2)

    return {
        "rouge_l_score": rouge,
        "tfidf_score": tfidf,
        "bert_score": bert,
        "weighted_similarity": round(weighted_similarity, 4),
        "final_marks": final_marks,
        "max_marks": max_marks,
        "percentage": round(weighted_similarity * 100, 2),
        "grade": _get_grade(weighted_similarity),
        "weights_used": weights,
    }


def _get_grade(similarity: float) -> str:
    """Convert similarity score to letter grade."""
    if similarity >= 0.85:
        return "O (Outstanding)"
    if similarity >= 0.70:
        return "A+ (Excellent)"
    if similarity >= 0.55:
        return "A (Good)"
    if similarity >= 0.40:
        return "B (Average)"
    if similarity >= 0.25:
        return "C (Below Average)"
    return "F (Insufficient)"
