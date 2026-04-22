# Exam Analyzer - AI-Powered Academic Platform

## Project Overview
Exam Analyzer is a secure, role-based academic platform for university faculties and students. 
It facilitates academic material sharing, AI-assisted exam marking, and intelligent study recommendations. The capstone focuses on a strong modular architecture, keeping clean boundaries for future OCR, Handwriting Recognition, and LLM integrations.

## Features (MVP Version)
- **Role-Based Access:** Isolated Dashboards for Faculty & Student.
- **Material Management:** Faculty can upload, share, and request access to materials.
- **Demo AI Evaluation:** Faculty upload exam scripts, attach text, and the system simulates semantic comparison using an evaluation engine against a provided rubric.
- **Student Performance:** Track CGPA and view weak areas.
- **Future-Ready ML:** Isolated service interfaces in the backend (`ml_services/`) prepared for Transformer models.

## Tech Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS + Shadcn concepts
- Backend: Django + Django REST Framework + Simple JWT
- Database: SQLite (PostgreSQL configurations are commented for deployment)

## Setup Instructions

### Environment Setup
1. Define environment variables in `.env` inside `/backend/` and `/frontend/` if needed (e.g. `DATABASE_URL`, `JWT_SECRET`). 
   *(Note: The current demo works out-of-the box using default config without `.env`).*

### How to Run Locally

We strongly recommend using two separate console windows.
**Alternatively**, a script `run_demo.ps1` is provided in the root folder.

**1. Start the Django Backend:**
```bash
cd backend
python -m venv venv
.\\venv\\Scripts\\activate
pip install -r requirements.txt # (or install django djangorestframework django-cors-headers djangorestframework-simplejwt)
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser # Optional: to access the Django admin panel
python manage.py runserver
```

**2. Start the Vite Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Demo Credentials

`	ext
Faculty User: admin@exam.edu / password123
Student User: student2023@exam.edu / password123
`

By default, the demo mode allows you to register the first test users directly in the frontend or create them via backend API. For capstone display, initialize the `createsuperuser` as the primary Faculty/Admin account.

### Current Demo AI Limitations
Since this is an MVP build before advanced ML research is complete:
- The OCR text extraction defaults to generic simulation. Actual integration requires hooking up Tesseract/GCP Vision in `ml_services/evaluation_engine.py`.
- Automated answering checks use a word overlap heuristic (instead of a full Semantic NLP pipeline). Further development will involve plugging huggingface transformers into `suggest_marks`.

### Future Research Directions for Thesis
- Plug in specific NLP models for open-ended answer comprehension.
- Handwriting recognition models specifically trained locally.
- Predictive CGPA graphs and fully fleshed out "Buddy Assistant" chat interface driven by an LLM backend (e.g., Llama-3 locally connected).
