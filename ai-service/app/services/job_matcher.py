"""AI-powered job description matching service."""

import json
import logging
from typing import Optional

from openai import OpenAI

from app.core.config import settings
from app.models.schemas import JobMatchResponse

logger = logging.getLogger(__name__)

JOB_MATCH_PROMPT = """You are an expert recruitment AI that evaluates candidate-job compatibility.

Analyze the candidate's resume against the job description and provide:
1. A compatibility score from 0 to 100
2. A gap analysis explaining what the candidate lacks
3. List of matching skills
4. List of missing/required skills the candidate doesn't have
5. A recommendation (strongly recommend, recommend, consider, do not recommend)

Return ONLY a JSON object with these fields:
- compatibility_score: number 0-100
- gap_analysis: string explaining gaps
- matching_skills: array of matching skill strings
- missing_skills: array of missing skill strings
- recommendation: string (one of: strongly_recommend, recommend, consider, do_not_recommend)"""


class JobMatcherService:
    """Service for matching candidates to job descriptions."""

    def __init__(self):
        self.client: Optional[OpenAI] = None
        if settings.openai_api_key:
            self.client = OpenAI(api_key=settings.openai_api_key)

    def match_candidate(
        self,
        resume_text: str,
        job_description: str,
        required_skills: list[str],
    ) -> JobMatchResponse:
        """Match a candidate resume against a job description."""
        if not self.client:
            return self._fallback_match(resume_text, job_description, required_skills)

        try:
            prompt = f"""Resume:
{resume_text}

Job Description:
{job_description}

Required Skills: {', '.join(required_skills) if required_skills else 'Not specified'}"""

            response = self.client.chat.completions.create(
                model=settings.openai_model,
                messages=[
                    {"role": "system", "content": JOB_MATCH_PROMPT},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.2,
                max_tokens=1500,
                response_format={"type": "json_object"},
            )

            content = response.choices[0].message.content
            if content is None:
                return self._fallback_match(resume_text, job_description, required_skills)

            data = json.loads(content)
            return JobMatchResponse(**data)

        except Exception as e:
            logger.error(f"Error in job matching: {e}")
            return self._fallback_match(resume_text, job_description, required_skills)

    def _fallback_match(
        self,
        resume_text: str,
        job_description: str,
        required_skills: list[str],
    ) -> JobMatchResponse:
        """Fallback keyword-based matching."""
        resume_lower = resume_text.lower()
        jd_lower = job_description.lower()

        matching = [s for s in required_skills if s.lower() in resume_lower]
        missing = [s for s in required_skills if s.lower() not in resume_lower]

        if required_skills:
            score = (len(matching) / len(required_skills)) * 100
        else:
            # Count common significant words
            jd_words = set(jd_lower.split())
            resume_words = set(resume_lower.split())
            common = jd_words & resume_words
            score = min(len(common) / max(len(jd_words), 1) * 100, 100)

        if score >= 80:
            recommendation = "strongly_recommend"
        elif score >= 60:
            recommendation = "recommend"
        elif score >= 40:
            recommendation = "consider"
        else:
            recommendation = "do_not_recommend"

        gap_text = ""
        if missing:
            gap_text = f"Candidate lacks the following required skills: {', '.join(missing)}."

        return JobMatchResponse(
            compatibility_score=round(score, 1),
            gap_analysis=gap_text or "No significant gaps detected based on keyword analysis.",
            matching_skills=matching,
            missing_skills=missing,
            recommendation=recommendation,
        )


job_matcher_service = JobMatcherService()
