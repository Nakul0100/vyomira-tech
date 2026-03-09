"""API routes for the AI microservice."""

import logging

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.models.schemas import (
    EmbeddingRequest,
    EmbeddingResponse,
    FluffDetectionRequest,
    FluffDetectionResponse,
    JobMatchRequest,
    JobMatchResponse,
    ResumeParseRequest,
    ResumeParseResponse,
    ScreeningKitRequest,
    ScreeningKitResponse,
    SemanticSearchRequest,
    SemanticSearchResponse,
)
from app.services.fluff_detector import fluff_detector_service
from app.services.job_matcher import job_matcher_service
from app.services.resume_parser import resume_parser_service
from app.services.screening_kit import screening_kit_service
from app.services.semantic_search import semantic_search_service
from app.utils.text_extractor import extract_text

logger = logging.getLogger(__name__)

router = APIRouter()


# Resume Parsing
@router.post("/parse-resume", response_model=ResumeParseResponse)
async def parse_resume(request: ResumeParseRequest):
    """Parse resume text into structured data."""
    try:
        parsed = resume_parser_service.parse_resume(request.resume_text)
        return ResumeParseResponse(success=True, parsed_data=parsed)
    except Exception as e:
        logger.error(f"Resume parsing failed: {e}")
        return ResumeParseResponse(success=False, error=str(e))


@router.post("/parse-resume-file", response_model=ResumeParseResponse)
async def parse_resume_file(file: UploadFile = File(...)):
    """Parse an uploaded resume file (PDF/DOCX)."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required")

    if not (file.filename.lower().endswith(".pdf") or file.filename.lower().endswith(".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")

    try:
        file_bytes = await file.read()
        text = extract_text(file_bytes, file.filename)

        if not text.strip():
            return ResumeParseResponse(
                success=False, error="Could not extract text from the file"
            )

        parsed = resume_parser_service.parse_resume(text)
        return ResumeParseResponse(success=True, parsed_data=parsed)

    except Exception as e:
        logger.error(f"Resume file parsing failed: {e}")
        return ResumeParseResponse(success=False, error=str(e))


# Job Matching
@router.post("/match-job", response_model=JobMatchResponse)
async def match_job(request: JobMatchRequest):
    """Match a candidate resume against a job description."""
    try:
        result = job_matcher_service.match_candidate(
            resume_text=request.resume_text,
            job_description=request.job_description,
            required_skills=request.required_skills,
        )
        return result
    except Exception as e:
        logger.error(f"Job matching failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Semantic Search
@router.post("/semantic-search", response_model=SemanticSearchResponse)
async def semantic_search(request: SemanticSearchRequest):
    """Search candidates using natural language queries."""
    try:
        results = semantic_search_service.search_candidates(
            query=request.query, top_k=request.top_k
        )
        return SemanticSearchResponse(
            results=results, query=request.query, total=len(results)
        )
    except Exception as e:
        logger.error(f"Semantic search failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Fluff Detection
@router.post("/detect-fluff", response_model=FluffDetectionResponse)
async def detect_fluff(request: FluffDetectionRequest):
    """Detect suspicious patterns in a resume."""
    try:
        result = fluff_detector_service.detect_fluff(
            resume_text=request.resume_text,
            experience_years=request.experience_years,
        )
        return result
    except Exception as e:
        logger.error(f"Fluff detection failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Screening Kit
@router.post("/screening-kit", response_model=ScreeningKitResponse)
async def generate_screening_kit(request: ScreeningKitRequest):
    """Generate technical screening questions for a candidate."""
    try:
        result = screening_kit_service.generate_screening_kit(
            resume_text=request.resume_text,
            job_description=request.job_description,
            difficulty=request.difficulty,
            num_questions=request.num_questions,
        )
        return result
    except Exception as e:
        logger.error(f"Screening kit generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Embeddings
@router.post("/generate-embedding", response_model=EmbeddingResponse)
async def generate_embedding(request: EmbeddingRequest):
    """Generate embedding vector for text."""
    try:
        embedding = semantic_search_service.generate_embedding(request.text)
        return EmbeddingResponse(
            embedding=embedding, dimensions=len(embedding)
        )
    except Exception as e:
        logger.error(f"Embedding generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
