"""
Validator agent for RAG pipeline using OpenAI Agents SDK.

Uses the official OpenAI Agents SDK with Gemini 2.0 Flash to verify
response accuracy and prevent hallucinations.
"""
from typing import List, Dict, Any
import re
from ._external import Agent, Runner

from ..rag.citation import ChunkCitation
from ..models import ValidationStatus
from ..config.settings import settings


class ValidatorAgent:
    """
    Validator agent for response verification using OpenAI Agents SDK.

    Responsibilities:
    - Verify all statements are grounded in source chunks
    - Check citation accuracy
    - Detect potential hallucinations
    - Validate response completeness
    """

    def __init__(self):
        """Initialize validator agent with OpenAI Agents SDK."""
        self.model = settings.gemini_model_validator

    async def validate(
        self,
        query: str,
        response_text: str,
        source_citations: List[ChunkCitation]
    ) -> Dict[str, Any]:
        """
        Validate response against source citations using OpenAI Agents SDK.

        Args:
            query: Original user query
            response_text: Generated response text
            source_citations: Source chunks used for generation

        Returns:
            Validation result with status and issues
        """
        issues = []

        # Check 1: Response not empty
        if not response_text or not response_text.strip():
            issues.append("Response is empty")
            return {
                "status": ValidationStatus.FAILED,
                "issues": issues,
                "passed_checks": 0,
                "total_checks": 5
            }

        # Check 2: Citations present (unless "not covered" response)
        if not self._is_out_of_scope_response(response_text):
            if not source_citations:
                issues.append("No source citations provided")

            # Check 3: Response mentions sources
            if not self._has_citation_references(response_text):
                issues.append("Response does not reference sources")

        # Check 4: Use OpenAI Agents SDK to detect hallucinations
        hallucination_check = await self._check_hallucination_with_agent(
            response_text,
            source_citations
        )
        if hallucination_check:
            issues.append(f"Potential hallucination detected: {hallucination_check}")

        # Check 5: Response addresses the query
        if not self._addresses_query(query, response_text):
            issues.append("Response does not address the query")

        # Determine validation status
        passed_checks = 5 - len(issues)

        if len(issues) == 0:
            status = ValidationStatus.PASSED
        elif len(issues) <= 2:
            status = ValidationStatus.WARNING
        else:
            status = ValidationStatus.FAILED

        return {
            "status": status,
            "issues": issues,
            "passed_checks": passed_checks,
            "total_checks": 5
        }

    async def _check_hallucination_with_agent(
        self,
        response_text: str,
        source_citations: List[ChunkCitation]
    ) -> str:
        """
        Use OpenAI Agents SDK to check if response contains hallucinations.

        Args:
            response_text: Generated response
            source_citations: Source chunks

        Returns:
            Description of hallucination if detected, empty string otherwise
        """
        if not source_citations:
            return ""

        # Build source context
        sources = "\n\n".join([
            f"Source {i+1}: {citation.excerpt}"
            for i, citation in enumerate(source_citations)
        ])

        instructions = """You are a fact-checker. Your job is to verify if a response is grounded in the provided sources.

Check if the response contains any information that is NOT present in the sources.

Respond with ONLY ONE of these:
- "VALID" if all information in the response comes from the sources
- "HALLUCINATION: [brief description]" if the response contains information not in the sources

Be strict in your evaluation."""

        prompt = f"""SOURCES:
{sources}

RESPONSE TO VERIFY:
{response_text}

Is this response grounded in the sources above?"""

        try:
            # Create validator agent
            agent = Agent(
                name="Fact Checker",
                instructions=instructions,
                model=self.model
            )

            # Run validation
            result = await Runner.run(agent, input=prompt)
            verdict = result.final_output.strip()

            if verdict.startswith("HALLUCINATION:"):
                return verdict.replace("HALLUCINATION:", "").strip()
            else:
                return ""

        except Exception as e:
            # Fallback to rule-based check on errors
            print(f"Agent error in validator: {e}. Using rule-based validation.")
            return self._check_hallucination_patterns(response_text)

    def _check_hallucination_patterns(self, response_text: str) -> str:
        """
        Rule-based hallucination pattern detection (fallback).

        Returns:
            Description of detected pattern, or empty string if none found
        """
        response_lower = response_text.lower()

        # Pattern 1: Overly confident statements without sources
        confident_without_source = [
            "it is well known that",
            "everyone knows",
            "obviously",
            "clearly",
            "it is common knowledge"
        ]
        for pattern in confident_without_source:
            if pattern in response_lower and not self._has_citation_references(response_text):
                return f"Confident statement without citation: '{pattern}'"

        # Pattern 2: External references
        external_refs = [
            "according to wikipedia",
            "research shows",
            "studies have shown",
            "experts say",
            "it has been proven"
        ]
        for pattern in external_refs:
            if pattern in response_lower:
                return f"External reference detected: '{pattern}'"

        # Pattern 3: Speculation
        speculation_words = [
            "probably",
            "might be",
            "could be",
            "perhaps",
            "possibly",
            "maybe"
        ]
        speculation_count = sum(1 for word in speculation_words if word in response_lower)
        if speculation_count > 2:
            return f"Excessive speculation ({speculation_count} instances)"

        return ""

    def _is_out_of_scope_response(self, response_text: str) -> bool:
        """Check if response indicates out-of-scope query."""
        out_of_scope_phrases = [
            "not covered in the available book content",
            "not found in the book",
            "topic is not covered",
            "no relevant content found"
        ]
        response_lower = response_text.lower()
        return any(phrase in response_lower for phrase in out_of_scope_phrases)

    def _has_citation_references(self, response_text: str) -> bool:
        """Check if response includes citation references."""
        citation_patterns = [
            r"according to",
            r"chapter \d+",
            r"section \d+",
            r"page \d+",
            r"\[source \d+\]",
            r"as mentioned in",
            r"the book states",
            r"from chapter"
        ]

        response_lower = response_text.lower()
        return any(re.search(pattern, response_lower) for pattern in citation_patterns)

    def _addresses_query(self, query: str, response_text: str) -> bool:
        """
        Check if response addresses the query.

        Simple heuristic: response should contain some key terms from query.
        """
        # Extract key terms from query (words longer than 3 chars)
        query_terms = [
            word.lower() for word in re.findall(r'\b\w+\b', query)
            if len(word) > 3
        ]

        if not query_terms:
            return True  # Can't validate, assume OK

        response_lower = response_text.lower()

        # Check if at least 30% of query terms appear in response
        matching_terms = sum(1 for term in query_terms if term in response_lower)
        match_ratio = matching_terms / len(query_terms)

        return match_ratio >= 0.3


# Global validator agent instance
validator_agent = ValidatorAgent()
