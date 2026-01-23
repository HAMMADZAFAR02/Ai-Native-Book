"""
Answer agent for RAG pipeline using OpenAI Agents SDK.

Uses the official OpenAI Agents SDK with Gemini 2.0 Flash to generate
responses from retrieved book chunks.
"""
from typing import List, Dict, Any, Optional
from ._external import Agent, Runner

from ..rag.citation import ChunkCitation
from ..config.settings import settings


class AnswerAgent:
    """
    Answer agent for response generation using OpenAI Agents SDK.

    Responsibilities:
    - Synthesize retrieved chunks into coherent answers
    - Enforce citation requirements
    - Adapt response complexity based on user profile
    - Handle out-of-scope queries
    """

    def __init__(self):
        """Initialize answer agent with OpenAI Agents SDK."""
        # Base agent will be created per request with dynamic instructions
        self.model = settings.gemini_model_answer

    async def generate_answer(
        self,
        query: str,
        citations: List[ChunkCitation],
        user_profile: Optional[Dict[str, Any]] = None,
        language: str = "en"
    ) -> Dict[str, Any]:
        """
        Generate answer from retrieved chunks using OpenAI Agents SDK.

        Args:
            query: User query
            citations: Retrieved book content chunks
            user_profile: Optional user profile for personalization
            language: Response language (default: "en")

        Returns:
            Dictionary with response_text, citations, and metadata
        """
        # Handle no relevant content
        if not citations:
            return {
                "response_text": "This topic is not covered in the available book content.",
                "citations": [],
                "generation_metadata": {
                    "model": self.model,
                    "temperature": 0.1,
                    "tokens_used": 0,
                    "no_content_found": True
                }
            }

        # Build context from citations
        context = self._format_context(citations)

        # Build instructions with user profile and language preferences
        instructions = self._build_instructions(user_profile, language)

        # Build user prompt
        user_prompt = self._build_user_prompt(query, context)

        try:
            # Create agent with dynamic instructions
            agent = Agent(
                name="Answer Generator",
                instructions=instructions,
                model=self.model
            )

            # Generate response using OpenAI Agents SDK
            result = await Runner.run(
                agent,
                input=user_prompt
            )

            return {
                "response_text": result.final_output,
                "citations": [c for c in citations],  # Pass through citations
                "generation_metadata": {
                    "model": self.model,
                    "temperature": 0.1,
                    "tokens_used": 0,  # TODO: Extract from result if available
                }
            }

        except Exception as e:
            # Fallback response on errors
            print(f"Agent error in answer agent: {e}")
            return {
                "response_text": "I apologize, but I'm having trouble generating a response right now. Please try again.",
                "citations": citations,
                "generation_metadata": {
                    "model": self.model,
                    "temperature": 0.1,
                    "tokens_used": 0,
                    "error": str(e)
                }
            }

    def _format_context(self, citations: List[ChunkCitation]) -> str:
        """Format citations as context for LLM."""
        context_parts = []
        for i, citation in enumerate(citations, 1):
            context_parts.append(
                f"[Source {i}] {citation.location.chapter}, "
                f"{citation.location.section}, Page {citation.location.page_number}\n"
                f"{citation.excerpt}\n"
            )
        return "\n".join(context_parts)

    def _build_instructions(
        self,
        user_profile: Optional[Dict[str, Any]],
        language: str
    ) -> str:
        """Build agent instructions with user profile and language preferences."""
        experience_level = "intermediate"
        if user_profile:
            experience_level = user_profile.get("software_experience", "intermediate")

        base_instructions = """You are an AI assistant helping learners understand technical book content.

CRITICAL RULES:
1. Answer ONLY using information from the provided sources
2. NEVER use external knowledge or training data
3. Include citations in your response (e.g., "According to Chapter 3, Section 3.2...")
4. If the sources don't contain enough information, say so explicitly
5. Never hallucinate or make up information

"""

        # Adjust complexity based on experience level
        if experience_level == "beginner":
            base_instructions += """RESPONSE STYLE:
- Use simple, clear language
- Provide analogies and examples
- Explain technical terms
- Assume no prior knowledge
"""
        elif experience_level == "advanced":
            base_instructions += """RESPONSE STYLE:
- Use technical language
- Be concise and precise
- Assume familiarity with concepts
- Focus on advanced details
"""
        else:  # intermediate
            base_instructions += """RESPONSE STYLE:
- Balance technical accuracy with clarity
- Explain complex concepts when needed
- Assume basic technical knowledge
"""

        if language == "ur":
            base_instructions += """\nLANGUAGE:
- Respond in Urdu
- Keep ALL technical terms, code, function names, and API references in English
- Use mixed Urdu-English for technical explanations
"""

        return base_instructions

    def _build_user_prompt(self, query: str, context: str) -> str:
        """Build user prompt with query and context."""
        return f"""SOURCES:
{context}

USER QUESTION:
{query}

Provide a clear, accurate answer based ONLY on the sources above. Include citations to specific sources in your response."""


# Global answer agent instance
answer_agent = AnswerAgent()
