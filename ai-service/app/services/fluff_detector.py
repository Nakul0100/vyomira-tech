"""AI-powered resume fluff detection service."""

import json
import logging
import re
from typing import Optional

from openai import OpenAI

from app.core.config import settings
from app.models.schemas import FluffDetectionResponse

logger = logging.getLogger(__name__)

FLUFF_DETECTION_PROMPT = """You are an expert resume fraud/fluff detector. Analyze the resume for suspicious patterns.

Check for:
1. Too many skills listed for the stated years of experience
2. Experience timeline inconsistencies (overlapping dates, gaps)
3. Keyword stuffing (unnaturally high density of buzzwords)
4. Vague descriptions without quantifiable achievements
5. Unrealistic career progression
6. Copy-paste job descriptions instead of personalized content
7. Inconsistent formatting suggesting different sources

Return a JSON object:
- risk_score: number 0-100 (0 = clean, 100 = highly suspicious)
- flags: array of objects with {type, description, severity} where severity is low/medium/high
- summary: brief assessment of the resume's authenticity"""


class FluffDetectorService:
    """Service for detecting resume fluff and suspicious patterns."""

    def __init__(self):
        self.client: Optional[OpenAI] = None
        if settings.openai_api_key:
            self.client = OpenAI(api_key=settings.openai_api_key)

    def detect_fluff(
        self, resume_text: str, experience_years: Optional[float] = None
    ) -> FluffDetectionResponse:
        """Detect fluff and suspicious patterns in a resume."""
        if not self.client:
            return self._fallback_detect(resume_text, experience_years)

        try:
            context = f"\nStated experience: {experience_years} years" if experience_years else ""
            response = self.client.chat.completions.create(
                model=settings.openai_model,
                messages=[
                    {"role": "system", "content": FLUFF_DETECTION_PROMPT},
                    {
                        "role": "user",
                        "content": f"Analyze this resume:{context}\n\n{resume_text}",
                    },
                ],
                temperature=0.2,
                max_tokens=1500,
                response_format={"type": "json_object"},
            )

            content = response.choices[0].message.content
            if content is None:
                return self._fallback_detect(resume_text, experience_years)

            data = json.loads(content)
            return FluffDetectionResponse(**data)

        except Exception as e:
            logger.error(f"Error in fluff detection: {e}")
            return self._fallback_detect(resume_text, experience_years)

    def _fallback_detect(
        self, resume_text: str, experience_years: Optional[float] = None
    ) -> FluffDetectionResponse:
        """Fallback rule-based fluff detection."""
        flags = []
        risk_score = 0.0

        # Count skills
        skill_keywords = [
            "python", "java", "javascript", "react", "angular", "vue",
            "node", "spring", "django", "flask", "docker", "kubernetes",
            "aws", "azure", "gcp", "sql", "nosql", "mongodb", "redis",
            "graphql", "rest", "microservices", "ci/cd", "agile", "scrum",
            "machine learning", "deep learning", "tensorflow", "pytorch",
            "blockchain", "cloud", "devops", "terraform",
        ]

        text_lower = resume_text.lower()
        found_skills = [s for s in skill_keywords if s in text_lower]

        # Flag: too many skills for low experience
        if experience_years and experience_years < 3 and len(found_skills) > 15:
            flags.append({
                "type": "excessive_skills",
                "description": f"Found {len(found_skills)} technical skills for {experience_years} years experience",
                "severity": "high",
            })
            risk_score += 25

        # Flag: keyword stuffing
        words = text_lower.split()
        if len(words) > 0:
            buzzwords = [
                "innovative", "synergy", "leverage", "paradigm",
                "cutting-edge", "best-in-class", "world-class",
                "thought leader", "guru", "ninja", "rockstar",
            ]
            buzz_count = sum(1 for w in buzzwords if w in text_lower)
            if buzz_count > 3:
                flags.append({
                    "type": "keyword_stuffing",
                    "description": f"Found {buzz_count} buzzwords that may indicate padding",
                    "severity": "medium",
                })
                risk_score += 15

        # Flag: very short resume
        if len(words) < 100:
            flags.append({
                "type": "too_short",
                "description": "Resume is unusually short, may be incomplete",
                "severity": "low",
            })
            risk_score += 10

        # Flag: no quantifiable achievements
        has_numbers = bool(re.search(r"\d+%|\$\d+|\d+\s*(users|customers|clients|projects)", text_lower))
        if not has_numbers and len(words) > 200:
            flags.append({
                "type": "no_quantifiable_achievements",
                "description": "No measurable achievements or metrics found",
                "severity": "medium",
            })
            risk_score += 15

        risk_score = min(risk_score, 100)

        summary = "Resume appears legitimate." if risk_score < 30 else (
            "Resume has some concerning patterns that warrant closer review."
            if risk_score < 60
            else "Resume shows multiple red flags and should be carefully verified."
        )

        return FluffDetectionResponse(
            risk_score=risk_score,
            flags=flags,
            summary=summary,
        )


fluff_detector_service = FluffDetectorService()
