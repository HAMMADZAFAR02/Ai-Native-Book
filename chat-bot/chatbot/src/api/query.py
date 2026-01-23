"""
Query API endpoint for chatbot interactions.

Handles POST /api/query with three-agent pipeline orchestration.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any
import uuid
from datetime import datetime

from ..models import QueryRequest, QueryResponse, ValidationStatus
from ..auth.middleware import get_current_user
from ..agents.retriever import retriever_agent
from ..agents.answer import answer_agent
from ..agents.validator import validator_agent
from ..rag.citation import citation_mapper
from ..services.safety import safety_service
from ..services.translation import translation_service

router = APIRouter(prefix="/api", tags=["query"])


@router.post("/query", response_model=QueryResponse)
async def submit_query(
    request: QueryRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> QueryResponse:
    """
    Submit a query to the chatbot.

    This endpoint orchestrates the three-agent pipeline:
    1. Retriever: Find relevant book chunks
    2. Answer: Generate response from chunks
    3. Validator: Verify response accuracy

    Args:
        request: Query request with query_text and optional parameters
        current_user: Authenticated user from JWT token

    Returns:
        QueryResponse with answer, citations, and validation status

    Raises:
        HTTPException: If query processing fails
    """
    try:
        # Extract user profile from JWT
        user_profile = {
            "user_id": current_user.get("sub"),
            "software_experience": current_user.get("experience_level", "intermediate"),
            "role": current_user.get("role", "student"),
        }

        # Step 1: Check for safety warnings (US5 - Safety-First Robotics Guidance)
        safety_warnings = safety_service.generate_safety_warnings(request.query_text)

        # Step 2: Retrieve relevant chunks (US1 - Basic Query, US2 - Selected-Text Mode)
        citations = await retriever_agent.retrieve(
            query=request.query_text,
            selected_text=request.selected_text,
            top_k=None,  # Use default from settings
            score_threshold=None,  # Use default from settings
        )

        # Step 3: Generate answer (US3 - Personalized Responses)
        answer_result = await answer_agent.generate_answer(
            query=request.query_text,
            citations=citations,
            user_profile=user_profile,
            language=request.language  # US4 - Urdu Translation handled in answer agent
        )

        # Step 4: Apply translation if Urdu mode (US4 - Urdu Translation Mode)
        response_text = answer_result["response_text"]
        if request.language == "ur" and not answer_result["generation_metadata"].get("no_content_found"):
            response_text = await translation_service.translate_to_urdu(response_text)

        # Step 5: Validate response
        validation_result = await validator_agent.validate(
            query=request.query_text,
            response_text=response_text,
            source_citations=citations
        )

        # Format citations for response
        formatted_citations = citation_mapper.format_citations(citations)

        # Create response
        response = QueryResponse(
            query_id=str(uuid.uuid4()),
            response_text=response_text,
            citations=formatted_citations,
            safety_warnings=safety_warnings,  # US5 - Safety warnings included
            validation_status=validation_result["status"],
            language=request.language,
            generation_metadata={
                **answer_result["generation_metadata"],
                "validation": {
                    "passed_checks": validation_result["passed_checks"],
                    "total_checks": validation_result["total_checks"],
                    "issues": validation_result["issues"]
                },
                "safety_warnings_triggered": safety_warnings is not None,
                "translation_applied": request.language == "ur"
            }
        )

        # TODO: Store query and response in database (after session management implemented)

        return response

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Query processing failed: {str(e)}"
        )


@router.get("/query/{query_id}")
async def get_query(
    query_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Retrieve a previous query and response.

    Args:
        query_id: Query identifier
        current_user: Authenticated user

    Returns:
        Query and response data

    Raises:
        HTTPException: If query not found
    """
    # TODO: Implement database retrieval
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Query history retrieval not yet implemented"
    )
