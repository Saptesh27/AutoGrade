# Python Virtual Environment Setup (No Version Conflicts)

Use this workflow every time you run or share the backend.

## 1) Install matching Python version

Use Python `3.10.x` or `3.11.x` (project prompt asks for 3.10+).
Avoid Python `3.14` for this stack because some ML/NLP wheels may not be available yet.

Verify:

```powershell
py -3.10 --version
```

## 2) Create virtual environment inside backend

From project root:

```powershell
cd backend
py -3.10 -m venv .venv
```

## 3) Activate virtual environment

PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks scripts once, run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

## 4) Upgrade pip tools inside venv

```powershell
python -m pip install --upgrade pip setuptools wheel
```

## 5) Install pinned dependencies

```powershell
pip install -r requirements.txt
```

## 6) Save exact lock file for sharing

After successful install:

```powershell
pip freeze > requirements-lock.txt
```

Share both `requirements.txt` and `requirements-lock.txt`.

- `requirements.txt`: human-maintained, curated pins
- `requirements-lock.txt`: exact environment snapshot for reproducibility

## 7) Recreate exact env on another machine

On teammate machine:

```powershell
cd backend
py -3.10 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip setuptools wheel
pip install -r requirements-lock.txt
```

## 8) Deactivate when done

```powershell
deactivate
```

## 9) Run backend

```powershell
python main.py
```

---

## Optional but recommended

- Keep venv folder untracked (`.gitignore` already added).
- Regenerate `requirements-lock.txt` only when dependencies intentionally change.
- If you use Tesseract OCR, install system Tesseract and ensure it is in PATH.
