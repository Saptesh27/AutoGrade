# Windows Setup Guide (From Scratch)

This guide sets up the project fully on a fresh Windows machine.

## 1) Prerequisites

Install these first:

- Git
- Node.js (LTS)
- Python 3.10
- Tesseract OCR

### Install Python 3.10 (PowerShell)

```powershell
py install 3.10
py -3.10 --version
```

### Install Tesseract OCR (PowerShell)

```powershell
winget install --id tesseract-ocr.tesseract --accept-package-agreements --accept-source-agreements
```

Optional (if not auto-detected later):

```powershell
$env:TESSERACT_CMD="C:\Program Files\Tesseract-OCR\tesseract.exe"
```

---

## 2) Clone and open project

```powershell
git clone <YOUR_REPO_URL>
cd IshitaSirProject
```

If project is already present, just open terminal at:

```powershell
cd c:\sd\IshitaSirProject
```

---

## 3) Backend setup (Python virtual environment)

```powershell
cd backend
py -3.10 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip setuptools wheel
```

Install dependencies:

```powershell
pip install -r requirements-lock.txt
```

If `requirements-lock.txt` is unavailable:

```powershell
pip install -r requirements.txt
```

Run backend:

```powershell
python main.py
```

Backend URLs:

- API: http://localhost:8000
- Docs: http://localhost:8000/docs

---

## 4) Frontend setup (new terminal)

Open a second terminal:

```powershell
cd c:\sd\IshitaSirProject\frontend
npm install
npm run dev
```

Frontend URL:

- App: http://localhost:5173

---

## 5) Daily run commands

### Terminal 1 (backend)

```powershell
cd c:\sd\IshitaSirProject\backend
.\.venv\Scripts\Activate.ps1
python main.py
```

### Terminal 2 (frontend)

```powershell
cd c:\sd\IshitaSirProject\frontend
npm run dev
```

---

## 6) Re-freeze Python dependencies after changes

When you intentionally update Python packages:

```powershell
cd c:\sd\IshitaSirProject\backend
.\.venv\Scripts\Activate.ps1
pip freeze > requirements-lock.txt
```

---

## 7) Common fixes

### PowerShell activation blocked

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

### `py -3.10` not found

```powershell
py -0p
py install 3.10
```

### OCR says Tesseract not found

```powershell
Test-Path "C:\Program Files\Tesseract-OCR\tesseract.exe"
```

If true, set env var in current terminal:

```powershell
$env:TESSERACT_CMD="C:\Program Files\Tesseract-OCR\tesseract.exe"
```
