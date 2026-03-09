"""Pydantic schemas for the AI microservice."""

from typing import Optional

from pydantic import BaseModel


class ParsedResume(BaseModel):
    """Structured resume data extracted by AI."""

    name: str = ""
    email: str = ""
    phone: str = ""
    experience_years: Optional[float] = None
    current_company: str = ""
    current_role: str = ""
    skills: list[str] = []
    education: list[dict] = []
    companies: list[dict] = []
    summary: str = ""
    certifications: list[str] = []
    languages: list[str] = []


class ResumeParseRequest(BaseModel):
    """Request to parse a resume."""

    resume_text: str
    candidate_id: Optional[str] = None


class ResumeParseResponse(BaseModel):
    """Response from resume parsing."""

    success: bool
    parsed_data: Optional[ParsedResume] = None
    error: Optional[str] = None


class JobMatchRequest(BaseModel):
    """Request to match a candidate with a job description."""

    resume_text: str
    job_description: str
    required_skills: list[str] = []


class JobMatchResponse(BaseModel):
    """Response from job matching."""

    compatibility_score: float
    gap_analysis: str
    matching_skills: list[str] = []
    missing_skills: list[str] = []
    recommendation: str = ""


class SemanticSearchRequest(BaseModel):
    """Request for semantic candidate search."""

    query: str
    top_k: int = 10


class SemanticSearchResult(BaseModel):
    """A single semantic search result."""

    candidate_id: str
    name: str
    score: float
    summary: str = ""
    skills: list[str] = []


class SemanticSearchResponse(BaseModel):
    """Response from semantic search."""

    results: list[SemanticSearchResult]
    query: str
    total: int


class FluffDetectionRequest(BaseModel):
    """Request for resume fluff detection."""

    resume_text: str
    experience_years: Optional[float] = None


class FluffDetectionResponse(BaseModel):
    """Response from fluff detection."""

    risk_score: float
    flags: list[dict] = []
    summary: str = ""


class ScreeningKitRequest(BaseModel):
    """Request to generate screening questions."""

    resume_text: str
    job_description: Optional[str] = None
    difficulty: str = "medium"
    num_questions: int = 5


class ScreeningQuestion(BaseModel):
    """A single screening question with ideal answer."""

    question: str
    ideal_answer: str
    category: str = ""
    difficulty: str = ""


class ScreeningKitResponse(BaseModel):
    """Response from screening kit generation."""

    questions: list[ScreeningQuestion]
    candidate_summary: str = ""


class EmbeddingRequest(BaseModel):
    """Request to generate embeddings."""

    text: str
    candidate_id: Optional[str] = None


class EmbeddingResponse(BaseModel):
    """Response from embedding generation."""

    embedding: list[float]
    dimensions: int
