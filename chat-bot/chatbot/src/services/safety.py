"""
Safety warning service for robotics-related queries.

Detects robotics hardware queries and provides safety warnings.
"""
from typing import List, Optional
import re

from ..models import SafetyWarning


class SafetyService:
    """
    Safety service for robotics guidance.

    Detects robotics-related queries and generates appropriate
    safety warnings before providing technical content.
    """

    # Robotics hardware keywords that trigger safety warnings
    HARDWARE_KEYWORDS = [
        "robot", "robotic", "motor", "servo", "actuator",
        "hardware", "physical", "real-world", "deployment",
        "control", "arm", "gripper", "manipulator",
        "power", "voltage", "current", "circuit",
        "sensor", "encoder", "imu", "lidar"
    ]

    # High-risk keywords that trigger stronger warnings
    HIGH_RISK_KEYWORDS = [
        "power", "voltage", "current", "high speed",
        "heavy", "sharp", "cutting", "drilling",
        "autonomous", "unsupervised"
    ]

    def __init__(self):
        """Initialize safety service."""
        pass

    def detect_robotics_query(self, query: str) -> bool:
        """
        Detect if query is robotics-related.

        Args:
            query: User query text

        Returns:
            True if query involves robotics hardware
        """
        query_lower = query.lower()

        # Check for hardware keywords
        for keyword in self.HARDWARE_KEYWORDS:
            if keyword in query_lower:
                return True

        return False

    def assess_risk_level(self, query: str) -> str:
        """
        Assess risk level of robotics query.

        Args:
            query: User query text

        Returns:
            Risk level: "low", "medium", or "high"
        """
        query_lower = query.lower()

        # Check for high-risk keywords
        high_risk_count = sum(
            1 for keyword in self.HIGH_RISK_KEYWORDS
            if keyword in query_lower
        )

        if high_risk_count >= 2:
            return "high"
        elif high_risk_count == 1:
            return "medium"
        else:
            return "low"

    def generate_safety_warnings(
        self,
        query: str
    ) -> Optional[List[SafetyWarning]]:
        """
        Generate safety warnings for robotics queries.

        Args:
            query: User query text

        Returns:
            List of SafetyWarning objects, or None if not robotics-related
        """
        if not self.detect_robotics_query(query):
            return None

        risk_level = self.assess_risk_level(query)
        warnings = []

        # Base safety warning (always included for robotics queries)
        warnings.append(SafetyWarning(
            type="hardware_risk",
            severity=risk_level,
            message=(
                "⚠️ SAFETY FIRST: Always test robotics implementations in simulation "
                "before deploying to physical hardware. Verify all safety constraints "
                "and emergency stop procedures are in place."
            )
        ))

        # Additional warnings based on risk level
        if risk_level in ["medium", "high"]:
            warnings.append(SafetyWarning(
                type="physical_harm",
                severity=risk_level,
                message=(
                    "⚠️ PHYSICAL SAFETY: Robotics hardware can cause injury or equipment "
                    "damage. Ensure proper safety barriers, emergency stops, and supervision "
                    "are in place during testing and operation."
                )
            ))

        if risk_level == "high":
            warnings.append(SafetyWarning(
                type="equipment_damage",
                severity="high",
                message=(
                    "⚠️ HIGH RISK: This operation involves high-risk hardware control. "
                    "Consult with experienced robotics engineers and follow all safety "
                    "protocols. Never operate unsupervised or without proper training."
                )
            ))

        return warnings


# Global safety service instance
safety_service = SafetyService()
