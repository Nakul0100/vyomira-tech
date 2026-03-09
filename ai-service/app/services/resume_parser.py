"""AI-powered resume parsing service."""

import json
import logging
import re
from typing import Optional

from openai import OpenAI

from app.core.config import settings
from app.models.schemas import ParsedResume

logger = logging.getLogger(__name__)

RESUME_PARSE_PROMPT = """You are an expert resume parser. Extract structured information from the following resume text.
Return a JSON object with these fields:
- name: Full name of the candidate
- email: Email address
- phone: Phone number
- experience_years: Total years of professional experience (number)
- current_company: Current or most recent company
- current_role: Current or most recent job title
- skills: Array of technical and professional skills
- education: Array of objects with {degree, institution, year, field}
- companies: Array of objects with {name, role, duration, description}
- summary: A 2-3 sentence professional summary
- certifications: Array of certification names
- languages: Array of spoken/programming languages

Be accurate and extract only what is explicitly stated. If a field is not found, use empty string or empty array.
Return ONLY valid JSON, no markdown formatting."""


class ResumeParserService:
    """Service for parsing resumes using LLM."""

    def __init__(self):
        self.client: Optional[OpenAI] = None
        if settings.openai_api_key:
            self.client = OpenAI(api_key=settings.openai_api_key)

    def parse_resume(self, resume_text: str) -> ParsedResume:
        """Parse resume text into structured data using LLM."""
        if not self.client:
            logger.warning("OpenAI client not configured, using fallback parser")
            return self._fallback_parse(resume_text)

        try:
            response = self.client.chat.completions.create(
                model=settings.openai_model,
                messages=[
                    {"role": "system", "content": RESUME_PARSE_PROMPT},
                    {"role": "user", "content": f"Parse this resume:\n\n{resume_text}"},
                ],
                temperature=0.1,
                max_tokens=2000,
                response_format={"type": "json_object"},
            )

            content = response.choices[0].message.content
            if content is None:
                logger.error("Empty response from OpenAI")
                return self._fallback_parse(resume_text)

            parsed_data = json.loads(content)
            return ParsedResume(**parsed_data)

        except Exception as e:
            logger.error(f"Error parsing resume with LLM: {e}")
            return self._fallback_parse(resume_text)

    def _fallback_parse(self, text: str) -> ParsedResume:
        """Fallback regex-based parser when LLM is unavailable."""
        email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", text)
        phone_match = re.search(
            r"[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{7,15}", text
        )

        # Extract skills by common patterns
        skill_keywords = [
            "Python", "Java", "JavaScript", "TypeScript", "React", "Angular",
            "Vue", "Node.js", "Spring", "Django", "FastAPI", "SQL", "PostgreSQL",
            "MongoDB", "Redis", "Docker", "Kubernetes", "AWS", "Azure", "GCP",
            "Git", "CI/CD", "REST", "GraphQL", "Machine Learning", "AI",
            "TensorFlow", "PyTorch", "Pandas", "NumPy", "HTML", "CSS",
            "Tailwind", "Next.js", "Express", "Flask", "Go", "Rust", "C++",
            "C#", ".NET", "Ruby", "Rails", "PHP", "Laravel", "Swift", "Kotlin",
        ]
        found_skills = [s for s in skill_keywords if s.lower() in text.lower()]

        # Extract name (first line or first capitalized words)
        lines = text.strip().split("\n")
        name = ""
        for line in lines[:5]:
            clean = line.strip()
            if clean and not email_match or (email_match and email_match.group() not in clean):
                words = clean.split()
                if 1 < len(words) <= 4 and all(w[0].isupper() for w in words if w):
                    name = clean
                    break

        # Experience years extraction
        exp_match = re.search(
            r"(\d+)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:experience|exp)?",
            text,
            re.IGNORECASE,
        )
        experience_years = float(exp_match.group(1)) if exp_match else None

        return ParsedResume(
            name=name,
            email=email_match.group() if email_match else "",
            phone=phone_match.group() if phone_match else "",
            experience_years=experience_years,
            skills=found_skills,
            summary=lines[0].strip() if lines else "",
        )


resume_parser_service = ResumeParserService()
