# Smart Document Verification & Intelligence System

**AI-powered document verification backend + futuristic React frontend**

---

## Architecture Overview

```
Backend (FastAPI)           Frontend (React + Vite)
─────────────────           ──────────────────────
app/
├── main.py                 src/
├── config.py               ├── pages/
├── database.py             │   ├── Home.jsx
├── models/                 │   ├── AuthPage.jsx
│   ├── user.py             │   ├── Dashboard.jsx
│   └── document.py         │   ├── UploadPage.jsx
├── schemas/                │   ├── ResultPage.jsx
│   ├── user.py             │   └── AdminDashboard.jsx
│   └── document.py         ├── components/
├── routes/                 │   ├── Sidebar.jsx
│   ├── auth.py             │   ├── CyberBackground.jsx
│   ├── image.py            │   └── ProtectedRoute.jsx
│   ├── printed_doc.py      ├── layouts/
│   ├── handwritten.py      │   └── DashboardLayout.jsx
│   └── admin.py            ├── hooks/
├── services/               │   └── useAuth.jsx
│   ├── image_service.py    ├── services/
│   ├── ocr_service.py      │   └── api.js
│   ├── nlp_service.py      └── styles/
│   └── decision_service.py     └── globals.css
└── core/
    └── security.py
```

---

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Optional: install spaCy model
python -m spacy download en_core_web_sm

# Start the API
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API will be live at: http://localhost:8000  
Swagger docs at: http://localhost:8000/docs

**Default admin credentials** (auto-created on first run):
- Username: `admin`
- Password: `Admin@1234`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend at: http://localhost:5173

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | — | Register new user |
| POST | `/api/v1/auth/login` | — | Login, returns JWT |
| GET | `/api/v1/auth/profile` | User | Current user info |
| POST | `/api/v1/verify/image/` | User | Image forgery detection |
| POST | `/api/v1/verify/printed/` | User | Printed doc OCR + NLP |
| POST | `/api/v1/verify/handwritten/` | User | Handwritten doc verify |
| GET | `/api/v1/admin/analytics` | Admin | Full analytics |
| GET | `/api/v1/admin/documents` | Admin | All documents |
| GET | `/api/v1/admin/users` | Admin | All users |

---

## Verification Pipeline

```
Upload File
     │
     ▼
Image Preprocessing (Pillow)
     │
     ├── [Image Docs] ──► CNN Forgery Detector ──► Confidence Score
     │                    (replace with real model in production)
     │
     ├── [Printed Docs] ──► Tesseract OCR ──► spaCy NLP ──► Field Validation
     │
     └── [Handwritten] ──► Specialized OCR ──► NLP Pipeline ──► Score Adjustment
                                                        │
                                                        ▼
                                               Decision Engine
                                          (Weighted score fusion)
                                                        │
                                               ┌────────┴────────┐
                                            VERIFIED           REJECTED
                                          (score ≥ 0.62)    (score < 0.62)
```

---

## Production Upgrade Notes

1. **Replace simulated CNN** in `image_service.py → _cnn_forgery_score()` with:
   ```python
   model = torch.load("models/forgery_detector.pt")
   tensor = transforms(image).unsqueeze(0)
   score = torch.sigmoid(model(tensor)).item()
   ```

2. **PostgreSQL**: Change `DATABASE_URL` in `.env`:
   ```
   DATABASE_URL=postgresql://user:pass@localhost/docverify
   ```

3. **Environment variables** (create `.env` in `backend/`):
   ```
   SECRET_KEY=your-secure-random-key
   DATABASE_URL=postgresql://...
   TESSERACT_CMD=/usr/bin/tesseract
   ```

4. **spaCy model** (install once):
   ```bash
   python -m spacy download en_core_web_sm
   ```

---

## Tech Stack

**Backend**: FastAPI · SQLAlchemy · SQLite/PostgreSQL · JWT · Passlib · Pillow · Tesseract OCR · spaCy  
**Frontend**: React 18 · Vite · TailwindCSS · Framer Motion · Chart.js · Axios · React Router

---

*Smart Document Verification & Intelligence System v1.0*
