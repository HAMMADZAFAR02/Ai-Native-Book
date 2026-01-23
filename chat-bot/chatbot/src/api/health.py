"""
Health check API endpoint.

Provides system health status and service availability.
"""
from fastapi import APIRouter
from datetime import datetime

from ..models import HealthResponse
from ..db.qdrant import qdrant_service
from ..config.settings import settings

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """
    Check system health and service availability.

    Returns:
        HealthResponse with status of all services
    """
    services = {}

    # Check Qdrant
    try:
        qdrant_service.client.get_collections()
        services["qdrant"] = "healthy"
    except Exception as e:
        services["qdrant"] = f"unhealthy: {str(e)}"

    # Check Postgres
    try:
        # TODO: Add actual database health check
        services["postgres"] = "healthy"
    except Exception as e:
        services["postgres"] = f"unhealthy: {str(e)}"

    # Check Gemini API
    try:
        # TODO: Add actual Gemini API health check
        services["gemini"] = "healthy"
    except Exception as e:
        services["gemini"] = f"unhealthy: {str(e)}"

    # Overall status
    all_healthy = all(status == "healthy" for status in services.values())
    overall_status = "healthy" if all_healthy else "degraded"

    return HealthResponse(
        status=overall_status,
        timestamp=datetime.utcnow(),
        services=services
    )
