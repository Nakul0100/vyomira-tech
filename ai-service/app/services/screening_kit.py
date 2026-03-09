"""AI-powered technical screening question generation service."""

import json
import logging
from typing import Optional

from openai import OpenAI

from app.core.config import settings
from app.models.schemas import ScreeningKitResponse, ScreeningQuestion

logger = logging.getLogger(__name__)

SCREENING_PROMPT = """You are a senior technical interviewer. Generate screening questions based on the candidate's resume.

Requirements:
1. Questions should be relevant to the candidate's stated experience
2. Include a mix of technical and behavioral questions
3. Each question should have an ideal answer that a non-technical recruiter can use to evaluate
4. Questions should help verify the candidate's actual knowledge
5. Categorize each question (e.g., technical, behavioral, problem-solving, system-design)

Return a JSON object:
- questions: array of objects with {question, ideal_answer, category, difficulty}
  where difficulty is one of: easy, medium, hard
- candidate_summary: brief summary of candidate's key strengths to focus on"""


class ScreeningKitService:
    """Service for generating technical screening questions."""

    def __init__(self):
        self.client: Optional[OpenAI] = None
        if settings.openai_api_key:
            self.client = OpenAI(api_key=settings.openai_api_key)

    def generate_screening_kit(
        self,
        resume_text: str,
        job_description: Optional[str] = None,
        difficulty: str = "medium",
        num_questions: int = 5,
    ) -> ScreeningKitResponse:
        """Generate screening questions based on resume and job description."""
        if not self.client:
            return self._fallback_generate(resume_text, num_questions)

        try:
            context = f"\nJob Description:\n{job_description}" if job_description else ""
            prompt = f"""Generate {num_questions} {difficulty}-difficulty screening questions.

Resume:
{resume_text}
{context}"""

            response = self.client.chat.completions.create(
                model=settings.openai_model,
                messages=[
                    {"role": "system", "content": SCREENING_PROMPT},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.3,
                max_tokens=2000,
                response_format={"type": "json_object"},
            )

            content = response.choices[0].message.content
            if content is None:
                return self._fallback_generate(resume_text, num_questions)

            data = json.loads(content)
            questions = [ScreeningQuestion(**q) for q in data.get("questions", [])]

            return ScreeningKitResponse(
                questions=questions,
                candidate_summary=data.get("candidate_summary", ""),
            )

        except Exception as e:
            logger.error(f"Error generating screening kit: {e}")
            return self._fallback_generate(resume_text, num_questions)

    def _fallback_generate(
        self, resume_text: str, num_questions: int = 5
    ) -> ScreeningKitResponse:
        """Generate basic screening questions without LLM."""
        text_lower = resume_text.lower()

        questions = []

        # Detect technologies and generate relevant questions
        tech_questions = {
            "python": ScreeningQuestion(
                question="Can you explain the difference between a list and a tuple in Python? When would you use one over the other?",
                ideal_answer="Lists are mutable (can be changed), tuples are immutable (cannot be changed). Tuples are used for fixed collections of items, are slightly faster, and can be used as dictionary keys. Lists are used when you need to modify the collection.",
                category="technical",
                difficulty="easy",
            ),
            "react": ScreeningQuestion(
                question="Explain the concept of React hooks. What are useState and useEffect used for?",
                ideal_answer="Hooks let you use state and lifecycle features in functional components. useState manages local state, useEffect handles side effects like API calls, subscriptions, or DOM updates. useEffect runs after render and can optionally clean up.",
                category="technical",
                difficulty="medium",
            ),
            "java": ScreeningQuestion(
                question="What is the difference between an abstract class and an interface in Java?",
                ideal_answer="Abstract classes can have both abstract and concrete methods, constructors, and state. Interfaces (before Java 8) only had abstract methods. Since Java 8, interfaces can have default methods. A class can implement multiple interfaces but extend only one abstract class.",
                category="technical",
                difficulty="medium",
            ),
            "docker": ScreeningQuestion(
                question="Explain the difference between a Docker image and a Docker container. How do you optimize Docker image sizes?",
                ideal_answer="An image is a read-only template/blueprint, a container is a running instance of an image. To optimize: use multi-stage builds, minimize layers, use alpine base images, leverage .dockerignore, and combine RUN commands.",
                category="technical",
                difficulty="medium",
            ),
            "aws": ScreeningQuestion(
                question="Describe a scenario where you would choose between EC2, ECS, and Lambda for deploying an application.",
                ideal_answer="EC2 for full control and long-running workloads. ECS for containerized applications needing orchestration. Lambda for event-driven, short-duration functions. Consider factors like cost, scaling needs, and operational overhead.",
                category="technical",
                difficulty="hard",
            ),
        }

        for tech, question in tech_questions.items():
            if tech in text_lower and len(questions) < num_questions:
                questions.append(question)

        # Add generic questions to fill remaining slots
        generic_questions = [
            ScreeningQuestion(
                question="Tell me about a challenging project you worked on. What was your role and how did you overcome the challenges?",
                ideal_answer="Look for: specific project details, clear role description, problem-solving approach, collaboration, and measurable outcomes. Red flag: vague answers without specifics.",
                category="behavioral",
                difficulty="easy",
            ),
            ScreeningQuestion(
                question="How do you approach debugging a complex issue in production?",
                ideal_answer="Good answers include: checking logs first, reproducing the issue, using monitoring tools, systematic elimination, root cause analysis, and implementing fixes with proper testing before deployment.",
                category="problem-solving",
                difficulty="medium",
            ),
            ScreeningQuestion(
                question="Describe how you would design a system to handle 10,000 concurrent users.",
                ideal_answer="Look for: load balancing, horizontal scaling, caching strategies (Redis), database optimization, CDN usage, async processing, and monitoring. Should mention specific technologies they have experience with.",
                category="system-design",
                difficulty="hard",
            ),
        ]

        for q in generic_questions:
            if len(questions) < num_questions:
                questions.append(q)

        return ScreeningKitResponse(
            questions=questions[:num_questions],
            candidate_summary="Screening questions generated based on resume keyword analysis.",
        )


screening_kit_service = ScreeningKitService()
