import os
import sys
import random
from contextlib import asynccontextmanager
from typing import List, Optional

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import engine, get_db, Base
import models
import schemas

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(title="CityFix API", version="4.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STATIC_DIR = os.path.join(ROOT_DIR, "static")

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "CityFix Civic Intelligence API"}

@app.get("/api/issues", response_model=List[schemas.IssueResponse])
def list_issues(category: Optional[str] = None, status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.CivicIssue)
    if category and category != "All":
        query = query.filter(models.CivicIssue.category == category)
    if status and status != "All":
        query = query.filter(models.CivicIssue.status == status)
    return query.order_by(desc(models.CivicIssue.upvotes)).all()

@app.post("/api/issues", response_model=schemas.IssueResponse)
def create_issue(issue: schemas.IssueCreate, db: Session = Depends(get_db)):
    new_issue = models.CivicIssue(
        ticket_code=f"CFX-2026-{random.randint(200, 999)}",
        title=issue.title,
        description=issue.description,
        category=issue.category,
        ward=issue.ward,
        location_text=issue.location_text,
        severity=issue.severity or "Medium",
        reporter_name=issue.reporter_name or "Citizen Contributor",
        ai_detected_tag=issue.ai_detected_tag,
        image_data=issue.image_data,
    )
    db.add(new_issue)
    db.commit()
    db.refresh(new_issue)
    return new_issue

@app.post("/api/issues/{issue_id}/upvote", response_model=schemas.IssueResponse)
def upvote_issue(issue_id: int, db: Session = Depends(get_db)):
    issue = db.query(models.CivicIssue).filter(models.CivicIssue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    issue.upvotes += 1
    db.commit()
    db.refresh(issue)
    return issue

@app.patch("/api/issues/{issue_id}/status", response_model=schemas.IssueResponse)
def update_issue_status(issue_id: int, payload: schemas.IssueStatusUpdate, db: Session = Depends(get_db)):
    issue = db.query(models.CivicIssue).filter(models.CivicIssue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    issue.status = payload.status
    db.commit()
    db.refresh(issue)
    return issue

if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

@app.get("/")
def serve_index():
    return FileResponse(os.path.join(ROOT_DIR, "index.html"))
