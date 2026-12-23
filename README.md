# Vectrah Clinical Note Review Workspace

A portfolio prototype inspired by the public concept of an AI-powered electronic
medical record. Use fictional data only; do not enter real patient information.

## Project layout

- `frontend/` contains the React and TypeScript user interface.
- `backend/` contains the FastAPI service.
- SQLite will be used for local persistence in a later implementation step.

The planned note will have a fictional consultation transcript and four editable
SOAP fields: Subjective, Objective, Assessment, and Plan. Its review status will
be Draft, In Review, or Reviewed. The editor will also protect unsaved changes.
These workflows and the database are not implemented in this initial scaffold.

## Prerequisites

- Node.js and npm
- Python 3.10 or later

## Install dependencies

From the project root, install the frontend and backend dependencies:

```powershell
Set-Location .\frontend
npm install

Set-Location ..\backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

## Run locally

Start the backend from `backend/`:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Start the frontend from `frontend/` in a second terminal:

```powershell
npm run dev
```

The backend health check is available at `http://127.0.0.1:8000/health`.
