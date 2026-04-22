# AI Exam Analyzer and Academic Management System

A full-stack web-based application designed to help teachers evaluate exam answer scripts using OCR and AI marking suggestions while providing an academic management platform for students and teachers.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, React Router v6, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Features**: JWT Auth, Multer (file uploads), Tesseract.js (OCR mock), Role-Based Access

## Directory Structure
- `backend/`: Node.js Express API.
- `frontend/`: Vite + React frontend dashboard.

## Setup Instructions

### 1. Prerequisites
- Node.js (v16+)
- MongoDB running locally on `localhost:27017`

### 2. Backend Setup
1. CD into backend: `cd backend`
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`: `cp .env.example .env`
4. Run server: `npm run dev` (Ensure nodemon is installed, or use `node server.js`)

### 3. Frontend Setup
1. CD into frontend: `cd frontend`
2. Install dependencies: `npm install`
3. Run dev server: `npm run dev`

### 4. Create Users
Since there is a registration form, use `/register` on the frontend. Select the role (`Student` or `Teacher`).

## Features Implemented
- [x] Secure JWT Auth with Role-based redirection
- [x] Teacher & Student distinct dashboards
- [x] Setup API Routes for Teacher Answer Script Upload
- [x] Multer File Upload utility
- [x] Tesseract OCR Mock Service integration
- [x] AI Fake Marks Generator service
- [x] Mongoose Schemas (User, AnswerScript, Routine, SharedFile)
- [x] Tailwind Beautiful Theming and Layouts

More details in `backend/server.js` and `frontend/src/App.jsx`.
