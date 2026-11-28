# CityFix — Civic Intelligence & Participatory Urban Governance

> **TuteDude Buildathon 2026** • `#TutedudeBuildathon` `#BuildForMyCity`

## Instant Netlify Deployment (Zero 404s)
- `index.html`, `static/styles.css`, `static/app.js`, `netlify.toml`, and `_redirects` sit directly at the repository root.
- **Drag & Drop Deploy**: Extract this ZIP and drag the extracted folder onto [app.netlify.com/drop](https://app.netlify.com/drop) — it goes live in 5 seconds with full interactive reporting, AI photo triage, upvoting, ward leaderboards, and volunteer drives.
- **GitHub Deploy**: Push this folder to GitHub and connect to Netlify with **Publish directory** set to `.` (default).

## Local Python FastAPI + PostgreSQL Backend (`backend/`)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
