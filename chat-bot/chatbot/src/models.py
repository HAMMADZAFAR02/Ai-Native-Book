"""
Pydantic models for API request/response validation.

Defines data schemas for queries, responses, user profiles, sessions, and citations.
"""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


# Enums
class ExperienceLevel(str, Enum):
    """User experience level."""
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


class UserRole(str, Enum):
    """User role."""
    STUDENT = "student"
    EDUCATOR = "educator"
    PROFESSIONAL = "professional"


class InteractionMode(str, Enum):
    """Query interaction mode."""
    FULL_BOOK = "full_book"
    SELECTED_TEXT = "selected_text"
    TRANSLATION = "translation"


class ValidationStatus(str, Enum):
    """Response validation status."""
    PASSED = "passed"
    FAILED = "failed"
    WARNING = "warning"


# Citation Model
class Citation(BaseModel):
    """Citation to book content source."""
    chunk_id: str
    chapter: str
    section: str
    page_number: int
    excerpt: str = Field(..., max_length=500)


# Safety Warning Model
class SafetyWarning(BaseModel):
    """Safety warning for robotics-related queries."""
    type: str  # hardware_risk | physical_harm | equipment_damage
    severity: str  # low | medium | high
    message: str


# User Profile Models
class UserProfileCreate(BaseModel):
    """User profile creation request."""
    email: EmailStr
    password: str = Field(..., min_length=8)
    full_name: str
    software_experience: ExperienceLevel
    hardware_experience: ExperienceLevel
    role: UserRole
    language_preference: str = "en"
    learning_preferences: Optional[Dict[str, Any]] = None


class UserProfileResponse(BaseModel):
    """User profile response."""
    user_id: str
    email: EmailStr
    full_name: str
    software_experience: ExperienceLevel
    hardware_experience: ExperienceLevel
    role: UserRole
    language_preference: str
    learning_preferences: Optional[Dict[str, Any]] = None
    created_at: datetime
    last_active_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserProfileUpdate(BaseModel):
    """User profile update request."""
    full_name: Optional[str] = None
    software_experience: Optional[ExperienceLevel] = None
    hardware_experience: Optional[ExperienceLevel] = None
    role: Optional[UserRole] = None
    language_preference: Optional[str] = None
    learning_preferences: Optional[Dict[str, Any]] = None


# Session Models
class SessionCreate(BaseModel):
    """Session creation request."""
    interaction_mode: InteractionMode = InteractionMode.FULL_BOOK


class SessionResponse(BaseModel):
    """Session response."""
    session_id: str
    user_id: str
    interaction_mode: InteractionMode
    active: bool
    created_at: datetime
    last_activity_at: datetime
    expires_at: datetime

    class Config:
        from_attributes = True


# Query Models
class QueryRequest(BaseModel):
    """Chatbot query request."""
    query_text: str = Field(..., min_length=1, max_length=2000)
    session_id: Optional[str] = None
    selected_text: Optional[str] = Field(None, max_length=10000)
    interaction_mode: InteractionMode = InteractionMode.FULL_BOOK
    language: str = "en"


# Chat Models (for streaming endpoint)
class ChatContext(BaseModel):
    """Selected text context for chat."""
    selectedText: str
    sourceUrl: str


class ChatMessageRequest(BaseModel):
    """Chat message request for streaming endpoint."""
    sessionId: str
    message: str = Field(..., min_length=1, max_length=5000)
    languageMode: str = "en"
    context: Optional[ChatContext] = None


class QueryResponse(BaseModel):
    """Chatbot query response."""
    query_id: str
    response_text: str
    citations: List[Citation]
    safety_warnings: Optional[List[SafetyWarning]] = None
    validation_status: ValidationStatus
    language: str
    generation_metadata: Dict[str, Any]


# Authentication Models
class SignupRequest(BaseModel):
    """User signup request."""
    email: EmailStr
    password: str = Field(..., min_length=8)
    full_name: str
    software_experience: ExperienceLevel
    hardware_experience: ExperienceLevel
    role: UserRole
    language_preference: str = "en"


class LoginRequest(BaseModel):
    """User login request."""
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    """Authentication response with JWT token."""
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserProfileResponse


# Health Check Model
class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    timestamp: datetime
    services: Dict[str, str]  # service_name -> status
