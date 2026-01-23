"""
Initial database schema migration.

Creates tables for user_profiles, sessions, queries, responses, analytics_records,
safety_warnings, and specification_references.

Revision ID: 001
Create Date: 2026-01-17
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Create initial database schema."""

    # User Profiles table
    op.create_table(
        'user_profiles',
        sa.Column('user_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('email', sa.String(255), unique=True, nullable=False),
        sa.Column('full_name', sa.String(255)),
        sa.Column('password_hash', sa.String(255), nullable=False),
        sa.Column('software_experience', sa.String(20), nullable=False),
        sa.Column('hardware_experience', sa.String(20), nullable=False),
        sa.Column('role', sa.String(20), nullable=False),
        sa.Column('learning_preferences', postgresql.JSONB, server_default='{}'),
        sa.Column('language_preference', sa.String(10), server_default='en'),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
        sa.Column('last_active_at', sa.TIMESTAMP(timezone=True)),
        sa.CheckConstraint("software_experience IN ('beginner', 'intermediate', 'advanced')"),
        sa.CheckConstraint("hardware_experience IN ('beginner', 'intermediate', 'advanced')"),
        sa.CheckConstraint("role IN ('student', 'educator', 'professional')"),
    )
    op.create_index('idx_user_profiles_email', 'user_profiles', ['email'])
    op.create_index('idx_user_profiles_last_active', 'user_profiles', ['last_active_at'])

    # Sessions table
    op.create_table(
        'sessions',
        sa.Column('session_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('user_profiles.user_id', ondelete='CASCADE'), nullable=False),
        sa.Column('conversation_context', postgresql.JSONB, server_default='[]'),
        sa.Column('interaction_mode', sa.String(20), server_default='full_book'),
        sa.Column('active', sa.Boolean, server_default='true'),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
        sa.Column('last_activity_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
        sa.Column('expires_at', sa.TIMESTAMP(timezone=True), server_default=sa.text("NOW() + INTERVAL '30 minutes'")),
        sa.CheckConstraint("interaction_mode IN ('full_book', 'selected_text', 'translation')"),
    )
    op.create_index('idx_sessions_user_id', 'sessions', ['user_id'])
    op.create_index('idx_sessions_active', 'sessions', ['active'], postgresql_where=sa.text('active = true'))
    op.create_index('idx_sessions_expires_at', 'sessions', ['expires_at'])

    # Queries table
    op.create_table(
        'queries',
        sa.Column('query_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('session_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('sessions.session_id', ondelete='CASCADE'), nullable=False),
        sa.Column('query_text', sa.Text, nullable=False),
        sa.Column('selected_text', sa.Text),
        sa.Column('interaction_mode', sa.String(20), nullable=False),
        sa.Column('language', sa.String(10), server_default='en'),
        sa.Column('retrieval_metadata', postgresql.JSONB),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('idx_queries_session_id', 'queries', ['session_id'])
    op.create_index('idx_queries_created_at', 'queries', ['created_at'])
    op.create_index('idx_queries_interaction_mode', 'queries', ['interaction_mode'])

    # Responses table
    op.create_table(
        'responses',
        sa.Column('response_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('query_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('queries.query_id', ondelete='CASCADE'), unique=True, nullable=False),
        sa.Column('response_text', sa.Text, nullable=False),
        sa.Column('citations', postgresql.JSONB, nullable=False),
        sa.Column('safety_warnings', postgresql.JSONB),
        sa.Column('validation_status', sa.String(20), nullable=False),
        sa.Column('generation_metadata', postgresql.JSONB),
        sa.Column('language', sa.String(10), server_default='en'),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
        sa.CheckConstraint("validation_status IN ('passed', 'failed', 'warning')"),
    )
    op.create_index('idx_responses_query_id', 'responses', ['query_id'])
    op.create_index('idx_responses_validation_status', 'responses', ['validation_status'])
    op.create_index('idx_responses_created_at', 'responses', ['created_at'])

    # Analytics Records table
    op.create_table(
        'analytics_records',
        sa.Column('record_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('query_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('queries.query_id', ondelete='SET NULL')),
        sa.Column('metric_type', sa.String(50), nullable=False),
        sa.Column('metric_value', sa.Numeric, nullable=False),
        sa.Column('metric_unit', sa.String(20)),
        sa.Column('dimensions', postgresql.JSONB),
        sa.Column('recorded_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('idx_analytics_metric_type', 'analytics_records', ['metric_type'])
    op.create_index('idx_analytics_recorded_at', 'analytics_records', ['recorded_at'])
    op.create_index('idx_analytics_query_id', 'analytics_records', ['query_id'])

    # Safety Warnings table
    op.create_table(
        'safety_warnings',
        sa.Column('warning_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('warning_type', sa.String(50), nullable=False),
        sa.Column('severity', sa.String(20), nullable=False),
        sa.Column('trigger_keywords', postgresql.ARRAY(sa.Text)),
        sa.Column('message_template', sa.Text, nullable=False),
        sa.Column('language', sa.String(10), server_default='en'),
        sa.Column('active', sa.Boolean, server_default='true'),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
        sa.CheckConstraint("severity IN ('low', 'medium', 'high')"),
    )
    op.create_index('idx_safety_warnings_active', 'safety_warnings', ['active'], postgresql_where=sa.text('active = true'))
    op.create_index('idx_safety_warnings_type', 'safety_warnings', ['warning_type'])

    # Specification References table
    op.create_table(
        'specification_references',
        sa.Column('spec_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('requirement_id', sa.String(20), unique=True, nullable=False),
        sa.Column('requirement_type', sa.String(20), nullable=False),
        sa.Column('description', sa.Text, nullable=False),
        sa.Column('validation_rule', sa.Text),
        sa.Column('active', sa.Boolean, server_default='true'),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.func.now()),
        sa.CheckConstraint("requirement_type IN ('functional', 'success_criteria', 'acceptance')"),
    )
    op.create_index('idx_spec_references_requirement_id', 'specification_references', ['requirement_id'])
    op.create_index('idx_spec_references_type', 'specification_references', ['requirement_type'])


def downgrade() -> None:
    """Drop all tables."""
    op.drop_table('specification_references')
    op.drop_table('safety_warnings')
    op.drop_table('analytics_records')
    op.drop_table('responses')
    op.drop_table('queries')
    op.drop_table('sessions')
    op.drop_table('user_profiles')
