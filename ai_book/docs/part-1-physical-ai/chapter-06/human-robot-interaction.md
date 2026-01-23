---
sidebar_position: 7
---

# Human-Robot Interaction

## Natural Collaboration with Humanoids

The ultimate goal of humanoid robotics isn't just autonomous operation—it's seamless collaboration with humans. A humanoid assistant in a warehouse must understand when a worker gestures toward a shelf, navigate around people without startling them, and respond to verbal commands while maintaining safety. This requires integrating perception, planning, and control with an understanding of human social norms and safety requirements.

Effective human-robot interaction (HRI) distinguishes functional humanoids from truly useful ones. Technical capability means little if humans find the robot unpredictable, uncomfortable to work with, or unsafe. HRI research addresses these challenges through gesture recognition, social navigation, and safety-aware control strategies.

## Gesture Recognition and Interpretation

Humans communicate naturally through gestures—pointing, waving, beckoning. Humanoids must recognize these gestures and interpret their intent in context.

**Gesture Recognition Pipeline**:

1. **Skeleton Tracking**: Extract human pose from RGB-D cameras (e.g., using OpenPose, MediaPipe, or depth-based skeleton tracking)
2. **Feature Extraction**: Compute relevant features (hand position, arm angles, velocity)
3. **Gesture Classification**: Classify gesture type using machine learning (SVM, random forests, or neural networks)
4. **Intent Interpretation**: Map gesture to robot action based on context

**Common Gestures for Robot Control**:

- **Pointing**: Indicates direction or target object. Requires computing ray from shoulder through fingertip to identify referenced object.
- **Waving**: Attracts robot attention or signals greeting. Detected by periodic hand motion.
- **Stop**: Raised palm facing robot. High-priority safety gesture that immediately halts motion.
- **Come Here**: Beckoning motion. Robot should approach the person while maintaining safe distance.

**Temporal Consistency**: Single-frame classification is noisy. Robust systems use temporal filtering (e.g., hidden Markov models or recurrent neural networks) to smooth classifications over time and reject false positives.

## Social Navigation

Humanoids sharing space with people must navigate in socially acceptable ways. Walking too close makes people uncomfortable; moving unpredictably causes confusion; blocking pathways frustrates users.

**Proxemics Theory**: Anthropologist Edward Hall defined personal space zones:
- **Intimate**: 0-0.45m (reserved for close relationships)
- **Personal**: 0.45-1.2m (friends and acquaintances)
- **Social**: 1.2-3.6m (professional interactions)
- **Public**: >3.6m (public speaking, performances)

Humanoids should maintain social distance (1.2-3.6m) during interactions unless explicitly invited closer or performing tasks requiring proximity (e.g., handing objects).

**Social Force Model**: Treats humans and robots as particles with repulsive forces. People exert virtual forces that push the robot away, with strength inversely proportional to distance. This creates natural avoidance behavior while allowing goal-directed motion.

**F<sub>social</sub> = Σᵢ A·exp((r<sub>i</sub> - d<sub>i</sub>)/B)·n̂<sub>i</sub>**

Where:
- A, B: Constants defining force strength and range
- r<sub>i</sub>: Preferred distance from person i
- d<sub>i</sub>: Actual distance to person i
- n̂<sub>i</sub>: Unit vector from person to robot

**Legibility**: Robot motions should clearly communicate intent. When approaching a person, the robot should face them and move smoothly rather than approaching from behind or making sudden direction changes.

## Safety-Aware Planning

Safety is paramount in HRI. Humanoids must prevent collisions, limit forces during contact, and provide emergency stops.

**Collision Avoidance Strategies**:

1. **Predictive Avoidance**: Predict human trajectories and plan robot paths that maintain safe separation
2. **Reactive Avoidance**: Use real-time sensor data to adjust motion when humans enter the robot's workspace
3. **Velocity Scaling**: Slow down when humans are nearby, stop if collision risk exceeds threshold

**ISO 13482 Safety Standard**: Defines requirements for personal care robots, including:
- Maximum contact forces (150N for transient contact, 50N for quasi-static)
- Emergency stop accessible within 1 second
- Collision detection and reaction within 0.5 seconds

**Safe Motion Planning**: Traditional motion planners optimize for efficiency (shortest path, minimum time). Safety-aware planners add constraints:
- Maintain minimum distance from humans
- Limit velocity and acceleration near people
- Prefer paths that keep humans in sensor field of view

## Code Example 1: Gesture Recognition System

```python
import numpy as np
from collections import deque

class GestureRecognizer:
    def __init__(self, history_length=30):
        self.history_length = history_length
        self.hand_positions = deque(maxlen=history_length)
        self.gesture_threshold = 0.7  # Confidence threshold

    def update_skeleton(self, skeleton_data):
        """
        Update with new skeleton tracking data

        Args:
            skeleton_data: Dictionary with joint positions
                          {'right_hand': [x, y, z], 'right_shoulder': [x, y, z], ...}
        """
        if 'right_hand' in skeleton_data:
            self.hand_positions.append(skeleton_data['right_hand'])

    def recognize_gesture(self, skeleton_data):
        """
        Recognize gesture from current skeleton state

        Args:
            skeleton_data: Current skeleton joint positions

        Returns:
            Tuple of (gesture_name, confidence, parameters)
        """
        # Update history
        self.update_skeleton(skeleton_data)

        # Need sufficient history for temporal gestures
        if len(self.hand_positions) < 10:
            return ('none', 0.0, {})

        # Check for each gesture type
        pointing = self.detect_pointing(skeleton_data)
        if pointing[1] > self.gesture_threshold:
            return pointing

        waving = self.detect_waving()
        if waving[1] > self.gesture_threshold:
            return waving

        stop = self.detect_stop(skeleton_data)
        if stop[1] > self.gesture_threshold:
            return stop

        beckoning = self.detect_beckoning()
        if beckoning[1] > self.gesture_threshold:
            return beckoning

        return ('none', 0.0, {})

    def detect_pointing(self, skeleton_data):
        """Detect pointing gesture and compute direction"""
        if 'right_hand' not in skeleton_data or 'right_shoulder' not in skeleton_data:
            return ('pointing', 0.0, {})

        hand = np.array(skeleton_data['right_hand'])
        shoulder = np.array(skeleton_data['right_shoulder'])
        elbow = np.array(skeleton_data.get('right_elbow', shoulder))

        # Arm should be extended (hand far from shoulder)
        arm_length = np.linalg.norm(hand - shoulder)
        if arm_length < 0.4:  # Minimum extension
            return ('pointing', 0.0, {})

        # Arm should be relatively straight
        upper_arm = elbow - shoulder
        forearm = hand - elbow
        arm_angle = np.arccos(np.dot(upper_arm, forearm) /
                             (np.linalg.norm(upper_arm) * np.linalg.norm(forearm) + 1e-6))

        if arm_angle < 2.8:  # ~160 degrees (straight)
            direction = (hand - shoulder) / arm_length
            confidence = 0.9
            return ('pointing', confidence, {'direction': direction})

        return ('pointing', 0.0, {})

    def detect_waving(self):
        """Detect waving gesture from hand motion history"""
        if len(self.hand_positions) < 20:
            return ('waving', 0.0, {})

        # Compute hand velocities
        positions = np.array(list(self.hand_positions))
        velocities = np.diff(positions, axis=0)

        # Waving has periodic lateral motion
        lateral_motion = velocities[:, 0]  # X-axis motion

        # Count direction changes (zero crossings)
        zero_crossings = np.sum(np.diff(np.sign(lateral_motion)) != 0)

        # Waving should have 3+ direction changes in recent history
        if zero_crossings >= 3:
            confidence = min(zero_crossings / 5.0, 1.0)
            return ('waving', confidence, {})

        return ('waving', 0.0, {})

    def detect_stop(self, skeleton_data):
        """Detect stop gesture (raised palm)"""
        if 'right_hand' not in skeleton_data or 'right_shoulder' not in skeleton_data:
            return ('stop', 0.0, {})

        hand = np.array(skeleton_data['right_hand'])
        shoulder = np.array(skeleton_data['right_shoulder'])

        # Hand should be above shoulder
        if hand[2] <= shoulder[2]:
            return ('stop', 0.0, {})

        # Hand should be in front of body
        if hand[1] <= shoulder[1]:
            return ('stop', 0.0, {})

        # Palm orientation (simplified - would use hand normal in practice)
        confidence = 0.85
        return ('stop', confidence, {})

    def detect_beckoning(self):
        """Detect beckoning gesture (come here)"""
        if len(self.hand_positions) < 15:
            return ('beckoning', 0.0, {})

        positions = np.array(list(self.hand_positions))

        # Beckoning has repeated forward-backward motion
        forward_motion = positions[:, 1]  # Y-axis (toward/away from body)

        # Check for periodic motion toward body
        motion_range = np.max(forward_motion) - np.min(forward_motion)
        if motion_range > 0.15:  # Significant motion range
            confidence = 0.8
            return ('beckoning', confidence, {})

        return ('beckoning', 0.0, {})

# Usage
recognizer = GestureRecognizer()

# Simulated skeleton data
skeleton = {
    'right_hand': [0.5, 0.3, 1.4],
    'right_elbow': [0.3, 0.2, 1.2],
    'right_shoulder': [0.1, 0.1, 1.3]
}

gesture, confidence, params = recognizer.recognize_gesture(skeleton)
print(f"Detected: {gesture} (confidence: {confidence:.2f})")

if gesture == 'pointing' and 'direction' in params:
    print(f"Pointing direction: {params['direction']}")
```

## Code Example 2: Social Navigation with Safety Constraints

```python
class SocialNavigator:
    def __init__(self, robot_radius=0.3):
        self.robot_radius = robot_radius
        self.social_distance = 1.5  # Preferred distance from humans (meters)
        self.max_velocity = 0.5     # m/s near humans
        self.safety_distance = 0.5  # Minimum allowed distance

    def compute_social_forces(self, robot_pos, human_positions):
        """
        Compute repulsive forces from nearby humans

        Args:
            robot_pos: [x, y] robot position
            human_positions: List of [x, y] human positions

        Returns:
            [fx, fy] total social force
        """
        total_force = np.zeros(2)

        A = 2.0  # Force strength
        B = 0.5  # Force range

        for human_pos in human_positions:
            # Vector from human to robot
            diff = np.array(robot_pos) - np.array(human_pos)
            distance = np.linalg.norm(diff)

            if distance < 0.01:  # Avoid division by zero
                continue

            # Unit vector
            direction = diff / distance

            # Social force (exponential repulsion)
            force_magnitude = A * np.exp((self.social_distance - distance) / B)
            total_force += force_magnitude * direction

        return total_force

    def plan_safe_trajectory(self, current_pos, goal_pos, human_positions):
        """
        Plan trajectory that respects social constraints

        Args:
            current_pos: [x, y] current robot position
            goal_pos: [x, y] goal position
            human_positions: List of [x, y] human positions

        Returns:
            List of waypoints from current to goal
        """
        trajectory = [current_pos]
        pos = np.array(current_pos)
        goal = np.array(goal_pos)

        max_steps = 100
        dt = 0.1  # Time step

        for step in range(max_steps):
            # Goal attraction force
            to_goal = goal - pos
            distance_to_goal = np.linalg.norm(to_goal)

            if distance_to_goal < 0.1:  # Reached goal
                break

            goal_force = to_goal / distance_to_goal

            # Social repulsion forces
            social_force = self.compute_social_forces(pos, human_positions)

            # Combined force
            total_force = goal_force + social_force

            # Normalize and scale by velocity
            velocity = self.max_velocity * total_force / (np.linalg.norm(total_force) + 1e-6)

            # Check safety constraints
            velocity = self.apply_safety_constraints(pos, velocity, human_positions)

            # Update position
            pos = pos + velocity * dt
            trajectory.append(pos.copy())

        return trajectory

    def apply_safety_constraints(self, pos, velocity, human_positions):
        """
        Modify velocity to maintain safety constraints

        Args:
            pos: Current position
            velocity: Desired velocity
            human_positions: List of human positions

        Returns:
            Safe velocity
        """
        # Check distance to nearest human
        min_distance = float('inf')
        for human_pos in human_positions:
            distance = np.linalg.norm(np.array(pos) - np.array(human_pos))
            min_distance = min(min_distance, distance)

        # Scale velocity based on proximity
        if min_distance < self.safety_distance:
            # Emergency stop
            return np.zeros(2)
        elif min_distance < self.social_distance:
            # Slow down proportionally
            scale = (min_distance - self.safety_distance) / (self.social_distance - self.safety_distance)
            velocity = velocity * scale

        return velocity

# Usage
navigator = SocialNavigator(robot_radius=0.3)

# Robot wants to move from [0, 0] to [5, 0]
# Humans at [2, 0.5] and [3, -0.5]
current = [0, 0]
goal = [5, 0]
humans = [[2, 0.5], [3, -0.5]]

trajectory = navigator.plan_safe_trajectory(current, goal, humans)

print(f"Planned trajectory with {len(trajectory)} waypoints")
print(f"Final position: {trajectory[-1]}")

# Verify safety
for waypoint in trajectory:
    for human in humans:
        dist = np.linalg.norm(np.array(waypoint) - np.array(human))
        if dist < navigator.safety_distance:
            print(f"Warning: Safety violation at {waypoint}")
```

:::tip Key Takeaways
- **Gesture recognition** enables natural communication, requiring skeleton tracking, feature extraction, and temporal filtering for robustness
- **Social navigation** respects human personal space using proxemics theory and social force models
- **Safety constraints** (ISO 13482) mandate collision avoidance, force limits, and emergency stops for human-robot collaboration
- **Legibility** of robot motion helps humans predict robot behavior, reducing anxiety and improving collaboration
- **Context-aware interpretation** maps recognized gestures to appropriate robot actions based on task and environment
:::

With human-robot interaction capabilities in place, we're ready to integrate all components into a complete system. The capstone project demonstrates how kinematics, dynamics, locomotion, manipulation, and interaction work together to accomplish real-world tasks.
