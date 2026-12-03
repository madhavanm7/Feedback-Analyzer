# FeedbackLoop Pro — AI-Powered Feedback Intelligence & Analytics

An end-to-end full-stack SaaS platform that collects feedback via QR codes, web forms, and CSV/Excel uploads, and transforms raw comments into sentiment insights, aspect-based analytics, executive summaries, and PDF business reports.

## Architecture

- **`frontend/`**: React + Vite + Tailwind CSS + Recharts (interactive dashboard, dynamic CSV/XLSX column mapper, QR code studio, review explorer, public mobile feedback form).
- **`backend/feedback-analyzer/`**: Java 17 + Spring Boot 4.2.0 (Spring Security + JWT authentication, MySQL persistence via Spring Data JPA, QR code PNG generation via ZXing, PDF Business Improvement Report export via OpenPDF, FastAPI client).
- **`ai-service/`**: Python FastAPI + Pandas + `openpyxl` + VADER Sentiment + Scikit-learn (CSV/XLSX parsing, data cleaning & deduplication, 3-class sentiment analysis, clause-level Aspect-Based Sentiment Analysis, TF-IDF recurring topic extraction, executive summaries, and corrective recommendations).

## Running Locally

### 1. MySQL Database
Ensure MySQL 8 is running on `localhost:3306` (the backend creates `feedbackloop_pro` automatically via `createDatabaseIfNotExist=true`). Configure credentials with environment variables if needed:
```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/feedbackloop_pro?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_password"
```

### 2. Python AI Service (`http://localhost:8001`)
```powershell
cd ai-service
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

### 3. Spring Boot Backend (`http://localhost:8080`)
```powershell
cd backend\feedback-analyzer
.\mvnw.cmd spring-boot:run
```

### 4. React Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm run dev
```

## Verification Tests

- **AI Service**: `cd ai-service && .\.venv\Scripts\python.exe -m pytest -v`
- **Backend**: `cd backend\feedback-analyzer && .\mvnw.cmd test`
- **Frontend Build**: `cd frontend && npm run build`

## Recommended Technology Architecture

**Frontend – React.js**
React + Vite + Tailwind CSS + Recharts
- File upload interface
- Dashboard and analytics charts
- Review exploration
- Report visualization

**Backend – Java Spring Boot**
Spring Boot + Spring Security + Spring Data JPA + REST APIs
- User authentication
- Organization management
- File upload management
- Review storage
- Analysis job management
- Communication with Python

**AI & Analytics – Python**
FastAPI + Pandas + NumPy + Scikit-learn + Transformers
- CSV and Excel processing
- Data cleaning
- Sentiment analysis
- Aspect extraction
- Trend analysis
- AI-generated recommendations

**Database – MySQL**
MySQL + DBeaver
- Users and organizations
- Uploaded datasets
- Review records
- Analysis results
- Reports

## Project Vision

Whether it's customer reviews, student evaluations, employee surveys, or event feedback, organizations often spend hours manually reading responses to identify common concerns and improvement areas. I wanted to solve this challenge by building an intelligent system that transforms raw feedback into meaningful business insights.

- Collects feedback through QR codes and web forms ✔
- Stores responses securely in a centralized database ✔
- Performs AI-powered sentiment analysis (Positive, Neutral & Negative) ✔
- Identifies recurring concerns and frequently discussed topics ✔
- Generates concise AI summaries from large volumes of textual feedback ✔
- Converts unstructured comments into actionable business insights ✔
- Displays real-time analytics through an interactive dashboard with KPIs, trends, satisfaction scores, and visual reports ✔
