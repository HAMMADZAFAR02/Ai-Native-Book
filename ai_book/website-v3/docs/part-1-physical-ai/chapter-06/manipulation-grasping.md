---
sidebar_position: 6
---

# Manipulation and Grasping

## The Challenge of Dexterous Manipulation

Picking up a coffee cup seems trivial to humans, but it requires solving multiple complex problems simultaneously. The robot must detect the cup's position and orientation, plan a collision-free arm trajectory, compute appropriate grasp points, apply sufficient force to lift without slipping, and maintain the grasp while moving. Each step involves perception, planning, and control working in concert.

Humanoid manipulation is particularly challenging because:

**Grasp Stability**: Unlike parallel-jaw grippers, humanoid hands have multiple fingers with many degrees of freedom. Computing stable grasps requires analyzing contact forces, friction constraints, and object geometry. A grasp that works for a rigid box may fail for a deformable object or one with irregular shape.

**Force Control**: Grasping too lightly causes objects to slip; grasping too hard damages fragile items or wastes energy. Humanoids need force feedback to modulate grip strength based on object properties and task requirements.

**Dexterity Requirements**: Many tasks require in-hand manipulation—rotating a screwdriver, adjusting a held object's orientation, or transferring items between hands. This demands coordinated finger control and real-time force sensing.

**Uncertainty**: Object properties (mass, friction, center of mass) are often unknown. Robust manipulation strategies must handle this uncertainty through adaptive control and sensory feedback.

## Grasp Planning Fundamentals

**Grasp Quality Metrics**:

A good grasp resists external disturbances in all directions. We quantify this using the grasp wrench space—the set of forces and torques the grasp can apply to the object.

For a grasp with n contact points, each contact i can apply force f<sub>i</sub> within a friction cone. The grasp matrix G relates contact forces to object wrench (force + torque):

**w = G · f**

Where:
- w: 6D wrench on object [f<sub>x</sub>, f<sub>y</sub>, f<sub>z</sub>, τ<sub>x</sub>, τ<sub>y</sub>, τ<sub>z</sub>]
- f: Contact forces [f<sub>1</sub>, f<sub>2</sub>, ..., f<sub>n</sub>]
- G: Grasp matrix (6×3n for point contacts with friction)

**Force Closure**: A grasp achieves force closure if it can resist arbitrary external wrenches. Mathematically, this requires that the grasp wrench space spans the full 6D wrench space. For planar grasps, three non-collinear contacts with friction typically suffice. For 3D objects, four contacts are generally needed.

**Grasp Synthesis Approaches**:

1. **Analytical Methods**: For simple geometries (cylinders, boxes), compute grasp points using geometric rules. Example: antipodal grasps place contacts on opposite sides along surface normals.

2. **Sampling-Based Methods**: Generate candidate grasp poses, evaluate quality metrics, and select the best. Fast but may miss optimal grasps.

3. **Learning-Based Methods**: Train neural networks on large grasp datasets to predict grasp success from visual input. Generalizes to novel objects but requires extensive training data.

## Force Control for Manipulation

Once a grasp is established, maintaining it during motion requires force control. Humanoid hands typically use hybrid position-force control: position control for finger placement, force control for contact forces.

**Impedance Control**:

Instead of commanding exact forces, impedance control specifies a desired relationship between position error and force:

**f = K<sub>p</sub>(x<sub>desired</sub> - x<sub>actual</sub>) + K<sub>d</sub>(ẋ<sub>desired</sub> - ẋ<sub>actual</sub>)**

This creates a virtual spring-damper system. High stiffness (large K<sub>p</sub>) maintains precise positions but transmits disturbances. Low stiffness provides compliance, absorbing impacts and adapting to contact geometry.

**Adaptive Grasping**:

When object properties are unknown, adaptive control adjusts grip force based on sensory feedback:

1. **Slip Detection**: Tactile sensors detect incipient slip (object beginning to move relative to fingers)
2. **Force Adjustment**: Increase grip force when slip detected
3. **Convergence**: Iterate until slip stops, achieving minimum necessary force

This prevents both object damage (over-grasping) and drops (under-grasping).

## Worked Example: Planning a Power Grasp

**Scenario**: Grasp a cylindrical bottle (radius 3cm, height 20cm, mass 0.5kg) with a 5-finger humanoid hand.

**Step 1**: Identify grasp type
- Power grasp: Wrap fingers around cylinder for maximum stability
- Precision grasp: Use fingertips for dexterity (not needed here)

**Step 2**: Compute contact points
- Thumb: [3cm, 0, 10cm] (opposite side from fingers)
- Fingers 1-4: Evenly spaced around cylinder at [-3cm, 0, 10cm] region

**Step 3**: Verify force closure
- 5 contacts with friction coefficient μ = 0.5
- Friction cones allow forces within 26.6° of surface normal
- Grasp matrix G has rank 6 → force closure achieved

**Step 4**: Compute required grip force
- Object weight: 0.5kg × 9.81m/s² = 4.9N
- Safety factor: 2.0 (account for acceleration, uncertainty)
- Required normal force per finger: (4.9N × 2.0) / (5 fingers × μ) = 3.9N

**Step 5**: Plan approach trajectory
- Pre-grasp pose: Fingers open, hand 10cm from bottle
- Approach: Move hand forward along bottle axis
- Close: Gradually close fingers until contact detected
- Grasp: Apply computed grip force

## Code Example 1: Grasp Planning and Quality Evaluation

```python
import numpy as np

class GraspPlanner:
    def __init__(self, friction_coefficient=0.5):
        self.mu = friction_coefficient
        self.g = 9.81

    def plan_cylindrical_grasp(self, radius, height, mass, n_fingers=5):
        """
        Plan a power grasp for cylindrical object

        Args:
            radius: Cylinder radius (meters)
            height: Cylinder height (meters)
            mass: Object mass (kg)
            n_fingers: Number of fingers (including thumb)

        Returns:
            Dictionary with contact points and required forces
        """
        # Contact points around cylinder at mid-height
        contact_points = []
        contact_normals = []

        # Thumb on one side
        contact_points.append([radius, 0, height/2])
        contact_normals.append([-1, 0, 0])  # Points inward

        # Other fingers distributed on opposite side
        for i in range(n_fingers - 1):
            angle = np.pi + (i - (n_fingers-2)/2) * (np.pi / (n_fingers-1))
            x = radius * np.cos(angle)
            y = radius * np.sin(angle)
            contact_points.append([x, y, height/2])
            contact_normals.append([-np.cos(angle), -np.sin(angle), 0])

        # Compute required grip force
        weight = mass * self.g
        safety_factor = 2.0
        total_normal_force = weight * safety_factor / self.mu
        force_per_finger = total_normal_force / n_fingers

        return {
            'contact_points': np.array(contact_points),
            'contact_normals': np.array(contact_normals),
            'force_per_finger': force_per_finger,
            'total_force': total_normal_force
        }

    def compute_grasp_matrix(self, contact_points, contact_normals):
        """
        Compute grasp matrix relating contact forces to object wrench

        Args:
            contact_points: Nx3 array of contact positions
            contact_normals: Nx3 array of contact normal directions

        Returns:
            6xN grasp matrix
        """
        n_contacts = len(contact_points)
        G = np.zeros((6, n_contacts))

        for i in range(n_contacts):
            p = contact_points[i]
            n = contact_normals[i]

            # Force component (first 3 rows)
            G[:3, i] = n

            # Torque component (last 3 rows): r × f
            G[3:, i] = np.cross(p, n)

        return G

    def check_force_closure(self, grasp_matrix):
        """
        Check if grasp achieves force closure

        Args:
            grasp_matrix: 6xN grasp matrix

        Returns:
            True if force closure achieved, False otherwise
        """
        # Force closure requires grasp matrix to have full rank (6)
        rank = np.linalg.matrix_rank(grasp_matrix)
        return rank == 6

    def evaluate_grasp_quality(self, grasp_matrix):
        """
        Compute grasp quality metric (minimum singular value)

        Args:
            grasp_matrix: 6xN grasp matrix

        Returns:
            Quality score (higher is better)
        """
        # Compute singular values
        U, s, Vt = np.linalg.svd(grasp_matrix)

        # Minimum singular value indicates worst-case resistance
        quality = np.min(s)

        return quality

# Usage
planner = GraspPlanner(friction_coefficient=0.5)

# Plan grasp for bottle
bottle_grasp = planner.plan_cylindrical_grasp(
    radius=0.03,
    height=0.20,
    mass=0.5,
    n_fingers=5
)

print(f"Contact points:\n{bottle_grasp['contact_points']}")
print(f"Force per finger: {bottle_grasp['force_per_finger']:.2f}N")

# Evaluate grasp quality
G = planner.compute_grasp_matrix(
    bottle_grasp['contact_points'],
    bottle_grasp['contact_normals']
)

has_force_closure = planner.check_force_closure(G)
quality = planner.evaluate_grasp_quality(G)

print(f"Force closure: {has_force_closure}")
print(f"Grasp quality: {quality:.4f}")
```

## Code Example 2: Force-Controlled Grasping with Slip Detection

```python
class ForceController:
    def __init__(self, initial_force=5.0, max_force=50.0):
        self.grip_force = initial_force
        self.max_force = max_force
        self.force_increment = 1.0  # N per adjustment
        self.slip_threshold = 0.1   # Slip velocity threshold (m/s)

    def detect_slip(self, tactile_readings):
        """
        Detect slip from tactile sensor readings

        Args:
            tactile_readings: Dictionary with 'shear_force' and 'normal_force'

        Returns:
            True if slip detected, False otherwise
        """
        # Slip occurs when shear force approaches friction limit
        shear = tactile_readings['shear_force']
        normal = tactile_readings['normal_force']

        # Friction coefficient estimate
        mu_effective = 0.5

        # Slip criterion: shear force > mu * normal force
        slip_ratio = shear / (normal + 1e-6)  # Avoid division by zero

        return slip_ratio > 0.9 * mu_effective

    def adjust_grip_force(self, slip_detected):
        """
        Adjust grip force based on slip detection

        Args:
            slip_detected: Boolean indicating slip

        Returns:
            Updated grip force command
        """
        if slip_detected:
            # Increase force to prevent slip
            self.grip_force = min(self.grip_force + self.force_increment,
                                 self.max_force)
            print(f"Slip detected! Increasing force to {self.grip_force:.1f}N")
        else:
            # Gradually reduce force to minimum necessary
            self.grip_force = max(self.grip_force - 0.1 * self.force_increment,
                                 5.0)  # Minimum 5N

        return self.grip_force

    def execute_grasp(self, target_object, approach_trajectory):
        """
        Execute grasp with force control and slip detection

        Args:
            target_object: Object properties (position, orientation)
            approach_trajectory: Planned hand trajectory

        Returns:
            Success status and final grip force
        """
        # Phase 1: Approach
        print("Phase 1: Approaching object...")
        for waypoint in approach_trajectory:
            # Move hand to waypoint (position control)
            pass  # In practice: send commands to robot

        # Phase 2: Close fingers until contact
        print("Phase 2: Closing fingers...")
        contact_detected = False
        finger_positions = np.zeros(5)  # 5 fingers

        while not contact_detected:
            finger_positions += 0.01  # Close incrementally
            # Check tactile sensors
            contact_forces = self.read_tactile_sensors()
            contact_detected = np.any(contact_forces > 0.5)  # 0.5N threshold

        print("Contact established")

        # Phase 3: Apply grip force with slip control
        print("Phase 3: Applying grip force...")
        stable_count = 0
        max_iterations = 100

        for iteration in range(max_iterations):
            # Read tactile sensors
            tactile_data = {
                'shear_force': np.random.uniform(0, 3),  # Simulated
                'normal_force': self.grip_force
            }

            # Detect slip
            slip = self.detect_slip(tactile_data)

            # Adjust force
            self.grip_force = self.adjust_grip_force(slip)

            # Check stability
            if not slip:
                stable_count += 1
            else:
                stable_count = 0

            # Converged if stable for 10 iterations
            if stable_count >= 10:
                print(f"Grasp stable at {self.grip_force:.1f}N")
                return True, self.grip_force

        print("Failed to achieve stable grasp")
        return False, self.grip_force

    def read_tactile_sensors(self):
        """Read force sensors on fingertips"""
        # In practice: query robot's tactile sensors
        # Here: return simulated values
        return np.random.uniform(0, 10, size=5)

# Usage
controller = ForceController(initial_force=5.0, max_force=50.0)

# Define approach trajectory
approach = [
    [0.3, 0.2, 0.5],  # Pre-grasp position
    [0.35, 0.2, 0.5],
    [0.40, 0.2, 0.5]  # Grasp position
]

# Execute grasp
target = {'position': [0.40, 0.2, 0.5], 'orientation': [0, 0, 0]}
success, final_force = controller.execute_grasp(target, approach)

print(f"Grasp execution: {'Success' if success else 'Failed'}")
print(f"Final grip force: {final_force:.1f}N")
```

## Integration with Perception

Successful manipulation requires tight integration with perception systems:

**Object Detection**: Identify objects in the scene using computer vision (YOLO, Mask R-CNN, or similar). This provides object class, bounding box, and segmentation mask.

**Pose Estimation**: Determine object's 6D pose (position + orientation) using depth cameras, point cloud processing, or learned pose estimators. Accurate pose is critical for grasp planning.

**Grasp Affordance Prediction**: Neural networks can predict graspable regions directly from RGB-D images, bypassing explicit object models. This enables grasping of novel objects.

**Tactile Feedback**: Force/torque sensors and tactile arrays provide real-time feedback during manipulation, enabling adaptive control and slip detection.

:::tip Key Takeaways
- **Grasp planning** requires analyzing contact geometry, friction constraints, and force closure to ensure stability
- **Force control** balances precision (high stiffness) and compliance (low stiffness) based on task requirements
- **Slip detection** enables adaptive grasping that applies minimum necessary force, preventing damage and conserving energy
- **Grasp quality metrics** (singular values of grasp matrix) quantify resistance to external disturbances
- **Perception integration** (object detection, pose estimation) is essential for autonomous manipulation in unstructured environments
:::

With manipulation capabilities established, humanoids can interact with objects in their environment. Next, we'll explore human-robot interaction—enabling natural, safe collaboration between humanoids and people.
