"""
Translation service for Urdu language support.

Uses Gemini for translation while preserving technical terms in English.
"""
import google.generativeai as genai
from typing import List
import re

from ..config.settings import settings


class TranslationService:
    """
    Translation service for multilingual support.

    Handles Urdu translation while preserving technical terms, code,
    function names, and API references in English.
    """

    def __init__(self):
        """Initialize translation service with Gemini."""
        genai.configure(api_key=settings.google_api_key)
        self.model = genai.GenerativeModel('gemini-1.5-flash')

    def _extract_technical_terms(self, text: str) -> List[str]:
        """
        Extract technical terms that should not be translated.

        Identifies:
        - Code blocks (```...```)
        - Inline code (`...`)
        - CamelCase identifiers
        - snake_case identifiers
        - Technical acronyms (uppercase)
        """
        technical_terms = []

        # Code blocks
        code_blocks = re.findall(r'```[\s\S]*?```', text)
        technical_terms.extend(code_blocks)

        # Inline code
        inline_code = re.findall(r'`[^`]+`', text)
        technical_terms.extend(inline_code)

        # CamelCase identifiers
        camel_case = re.findall(r'\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b', text)
        technical_terms.extend(camel_case)

        # snake_case identifiers
        snake_case = re.findall(r'\b[a-z]+_[a-z_]+\b', text)
        technical_terms.extend(snake_case)

        # Technical acronyms (2+ uppercase letters)
        acronyms = re.findall(r'\b[A-Z]{2,}\b', text)
        technical_terms.extend(acronyms)

        return list(set(technical_terms))

    async def translate_to_urdu(self, text: str) -> str:
        """
        Translate text to Urdu while preserving technical terms.

        Args:
            text: English text to translate

        Returns:
            Urdu translation with English technical terms preserved
        """
        if not text or not text.strip():
            return text

        # Extract technical terms
        technical_terms = self._extract_technical_terms(text)

        # Build translation prompt
        prompt = f"""Translate the following text to Urdu.

CRITICAL RULES:
1. Keep ALL technical terms in English (do not translate them)
2. Keep ALL code blocks, function names, and API references in English
3. Keep these specific terms in English: {', '.join(technical_terms[:20])}
4. Use mixed Urdu-English for technical explanations
5. Maintain the original meaning and technical accuracy

TEXT TO TRANSLATE:
{text}

Provide ONLY the Urdu translation (with English technical terms preserved)."""

        response = self.model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.2,
                max_output_tokens=2048,
            )
        )

        return response.text


# Global translation service instance
translation_service = TranslationService()
