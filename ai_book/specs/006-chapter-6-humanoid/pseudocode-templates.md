# Pseudocode Templates: Humanoid Robot Development

**Purpose**: Reference templates for code examples in Chapter 6 content
**Note**: All code is pseudocode for educational purposes, not production-ready

---

## Template 1: Forward Kinematics with DH Parameters

**Use in**: Section 2 (forward-kinematics.md)
**Complexity**: Simple to Moderate (~40 lines)

```python
# Forward Kinematics using Denavit-Hartenberg Parameters
import numpy as np

class ForwardKinematics:
    def __init__(self):
        # DH parameters for 7-DOF humanoid arm
        # Format: [a, alpha, d, theta_offset]
        self.dh_params = [
            [0,     np.pi/2,  0.1,   0],      # Joint 1 (shoulder yaw)
            [0,     -np.pi/2, 0,     0],      # Joint 2 (shoulder pitch)
            [0.3,   0,        0,     0],      # Joint 3 (shoulder roll)
            [0,     np.pi/2,  0,     0],      # Joint 4 (elbow pitch)
            [0.3,   0,        0,     0],      # Joint 5 (elbow roll)
            [0,     -np.pi/2, 0,     0],      # Joint 6 (wrist pitch)
            [0,     0,        0.1,   0]       # Joint 7 (wrist roll)
        ]

    def dh_transform(self, a, alpha, d, theta):
        """Compute transformation matrix from DH parameters"""
        ct = np.cos(theta)
        st = np.sin(theta)
        ca = np.cos(alpha)
        sa = np.sin(alpha)

        T = np.array([
            [ct,    -st*ca,  st*sa,   a*ct],
            [st,    ct*ca,   -ct*sa,  a*st],
            [0,     sa,      ca,      d],
            [0,     0,       0,       1]
        ])
        return T

    def compute_fk(self, joint_angles):
        """
        Compute forward kinematics for given joint angles

        Args:
            joint_angles: List of 7 joint angles in radians

        Returns:
            4x4 transformation matrix (end-effector pose)
        """
        T = np.eye(4)  # Start with identity matrix

        for i, (a, alpha, d, theta_offset) in enumerate(self.dh_params):
            theta = joint_angles[i] + theta_offset
            T_i = self.dh_transform(a, alpha, d, theta)
            T = T @ T_i  # Chain multiplication

        return T

    def get_end_effector_position(self, joint_angles):
        """Extract end-effector position from FK result"""
        T = self.compute_fk(joint_angles)
        position = T[:3, 3]  # Extract translation component
        return position

# Usage example
fk = ForwardKinematics()
joint_angles = [0, 0, 0, np.pi/4, 0, 0, 0]  # Example configuration
ee_pose = fk.compute_fk(joint_angles)
ee_position = fk.get_end_effector_position(joint_angles)
print(f"End-effector position: {ee_position}")
```

---

## Template 2: Numerical Inverse Kinematics Solver

**Use in**: Section 3 (inverse-kinematics.md)
**Complexity**: Moderate (~60 lines)

```python
# Numerical Inverse Kinematics using Jacobian Pseudo-Inverse
import numpy as np

class InverseKinematics:
    def __init__(self, fk_solver):
        self.fk = fk_solver
        self.n_joints = 7
        self.damping = 0.01  # Damping factor for singularity handling

    def compute_jacobian(self, joint_angles, delta=1e-6):
        """
        Compute Jacobian matrix using numerical differentiation

        Args:
            joint_angles: Current joint configuration
            delta: Small perturbation for numerical derivative

        Returns:
            6x7 Jacobian matrix (3 position + 3 orientation)
        """
        J = np.zeros((6, self.n_joints))

        # Current end-effector pose
        T0 = self.fk.compute_fk(joint_angles)
        p0 = T0[:3, 3]

        # Compute numerical derivatives
        for i in range(self.n_joints):
            # Perturb joint i
            q_perturbed = joint_angles.copy()
            q_perturbed[i] += delta

            # Compute perturbed pose
            T_perturbed = self.fk.compute_fk(q_perturbed)
            p_perturbed = T_perturbed[:3, 3]

            # Position Jacobian (first 3 rows)
            J[:3, i] = (p_perturbed - p0) / delta

            # Orientation Jacobian (simplified - axis-angle representation)
            # In full implementation, use rotation matrix difference
            J[3:, i] = 0  # Placeholder for orientation component

        return J

    def solve_ik(self, target_position, initial_guess=None, max_iterations=100, tolerance=1e-3):
        """
        Solve inverse kinematics using damped least squares

        Args:
            target_position: Desired end-effector position (3D)
            initial_guess: Initial joint configuration
            max_iterations: Maximum solver iterations
            tolerance: Convergence threshold

        Returns:
            Joint angles that achieve target position (or best attempt)
        """
        if initial_guess is None:
            q = np.zeros(self.n_joints)
        else:
            q = initial_guess.copy()

        for iteration in range(max_iterations):
            # Current end-effector position
            current_pos = self.fk.get_end_effector_position(q)

            # Position error
            error = target_position - current_pos
            error_norm = np.linalg.norm(error)

            # Check convergence
            if error_norm < tolerance:
                print(f"IK converged in {iteration} iterations")
                return q

            # Compute Jacobian (position part only)
            J = self.compute_jacobian(q)[:3, :]  # Use only position rows

            # Damped least squares (handles singularities)
            JtJ = J.T @ J
            damped_inverse = np.linalg.inv(JtJ + self.damping * np.eye(self.n_joints))
            J_pinv = damped_inverse @ J.T

            # Update joint angles
            dq = J_pinv @ error
            q += dq * 0.5  # Step size factor for stability

        print(f"IK did not converge (error: {error_norm:.4f})")
        return q

# Usage example
fk = ForwardKinematics()
ik = InverseKinematics(fk)

target_pos = np.array([0.4, 0.2, 0.3])  # Desired position
joint_solution = ik.solve_ik(target_pos)
print(f"Joint solution: {joint_solution}")
```

---

## Template 3: ZMP-Based Walking Controller

**Use in**: Section 5 (bipedal-locomotion.md)
**Complexity**: Complex (~80 lines)

```python
# ZMP-Based Bipedal Walking Controller
import numpy as np

class WalkingController:
    def __init__(self):
        # Gait parameters
        self.step_length = 0.2  # meters
        self.step_height = 0.05  # meters
        self.step_time = 1.0     # seconds
        self.double_support_ratio = 0.2  # 20% of gait cycle

        # Robot parameters
        self.com_height = 0.8    # Center of mass height
        self.foot_width = 0.1
        self.foot_length = 0.2

        # ZMP parameters
        self.g = 9.81  # Gravity

    def compute_zmp(self, com_position, com_acceleration):
        """
        Compute Zero-Moment Point from COM state

        Args:
            com_position: [x, y, z] COM position
            com_acceleration: [ax, ay, az] COM acceleration

        Returns:
            [x_zmp, y_zmp] ZMP position on ground
        """
        z_com = com_position[2]
        ax, ay, az = com_acceleration

        # ZMP equations (simplified, assumes flat ground)
        x_zmp = com_position[0] - (z_com / (self.g + az)) * ax
        y_zmp = com_position[1] - (z_com / (self.g + az)) * ay

        return np.array([x_zmp, y_zmp])

    def generate_foot_trajectory(self, start_pos, end_pos, phase):
        """
        Generate swing foot trajectory (parabolic)

        Args:
            start_pos: Starting foot position [x, y, z]
            end_pos: Target foot position [x, y, z]
            phase: Gait phase (0 to 1)

        Returns:
            Current foot position
        """
        # Linear interpolation in x-y
        xy = start_pos[:2] + phase * (end_pos[:2] - start_pos[:2])

        # Parabolic trajectory in z (swing height)
        z = start_pos[2] + 4 * self.step_height * phase * (1 - phase)

        return np.array([xy[0], xy[1], z])

    def generate_com_trajectory(self, support_foot_pos, swing_foot_pos, phase):
        """
        Generate COM trajectory for stable walking

        Args:
            support_foot_pos: Position of support foot
            swing_foot_pos: Position of swing foot
            phase: Gait phase (0 to 1)

        Returns:
            Desired COM position
        """
        # COM shifts toward support foot for stability
        # Simplified: COM stays above support polygon center
        com_x = support_foot_pos[0] + 0.5 * phase * self.step_length
        com_y = support_foot_pos[1]
        com_z = self.com_height

        return np.array([com_x, com_y, com_z])

    def execute_step(self, current_time):
        """
        Execute one walking step

        Args:
            current_time: Current time in gait cycle

        Returns:
            Desired foot positions and COM trajectory
        """
        # Compute gait phase (0 to 1)
        phase = (current_time % self.step_time) / self.step_time

        # Determine gait state
        if phase < self.double_support_ratio / 2:
            state = "double_support_start"
        elif phase < (1 - self.double_support_ratio / 2):
            state = "single_support"
        else:
            state = "double_support_end"

        # Generate trajectories based on state
        if state == "single_support":
            # Right foot support, left foot swing (example)
            support_pos = np.array([0, -self.foot_width/2, 0])
            swing_start = np.array([0, self.foot_width/2, 0])
            swing_end = np.array([self.step_length, self.foot_width/2, 0])

            swing_pos = self.generate_foot_trajectory(swing_start, swing_end, phase)
            com_pos = self.generate_com_trajectory(support_pos, swing_pos, phase)

            return {
                "right_foot": support_pos,
                "left_foot": swing_pos,
                "com": com_pos,
                "state": state
            }
        else:
            # Double support - both feet on ground
            return {
                "right_foot": np.array([0, -self.foot_width/2, 0]),
                "left_foot": np.array([0, self.foot_width/2, 0]),
                "com": np.array([0, 0, self.com_height]),
                "state": state
            }

# Usage example
controller = WalkingController()
time = 0.5  # 0.5 seconds into gait cycle
trajectory = controller.execute_step(time)
print(f"State: {trajectory['state']}")
print(f"COM position: {trajectory['com']}")
```

---

## Template 4: Grasp Planning and Execution

**Use in**: Section 6 (manipulation-grasping.md)
**Complexity**: Simple to Moderate (~50 lines)

```python
# Grasp Planning and Force Control
import numpy as np

class GraspPlanner:
    def __init__(self):
        self.gripper_width = 0.08  # Maximum gripper opening
        self.min_contact_points = 2

    def plan_parallel_jaw_grasp(self, object_geometry):
        """
        Plan grasp for parallel jaw gripper

        Args:
            object_geometry: Dict with 'type', 'dimensions'

        Returns:
            Grasp pose and gripper width
        """
        obj_type = object_geometry['type']
        dimensions = object_geometry['dimensions']

        if obj_type == 'cylinder':
            # Grasp cylinder around diameter
            diameter = dimensions['diameter']
            height = dimensions['height']

            # Grasp at mid-height
            grasp_position = np.array([0, 0, height/2])
            grasp_orientation = np.eye(3)  # Align with cylinder axis
            gripper_width = diameter + 0.01  # Small clearance

        elif obj_type == 'box':
            # Grasp box on smallest dimension
            width, depth, height = dimensions['width'], dimensions['depth'], dimensions['height']
            min_dim = min(width, depth)

            grasp_position = np.array([0, 0, height/2])
            grasp_orientation = np.eye(3)
            gripper_width = min_dim + 0.01

        else:
            raise ValueError(f"Unknown object type: {obj_type}")

        # Check if grasp is feasible
        if gripper_width > self.gripper_width:
            print("Warning: Object too large for gripper")
            return None

        return {
            'position': grasp_position,
            'orientation': grasp_orientation,
            'gripper_width': gripper_width
        }

    def compute_grasp_quality(self, contact_points, contact_normals):
        """
        Compute grasp quality metric (simplified)

        Args:
            contact_points: List of contact point positions
            contact_normals: List of contact normal vectors

        Returns:
            Grasp quality score (0 to 1)
        """
        if len(contact_points) < self.min_contact_points:
            return 0.0

        # Check force closure (simplified)
        # In full implementation: compute grasp matrix and check rank

        # Simple metric: contact point spread
        contact_array = np.array(contact_points)
        spread = np.std(contact_array, axis=0).mean()

        # Normalize to 0-1 range
        quality = min(spread / 0.1, 1.0)

        return quality

class ForceController:
    def __init__(self):
        self.target_force = 10.0  # Newtons
        self.force_tolerance = 1.0
        self.kp = 0.1  # Proportional gain

    def compute_gripper_command(self, measured_force):
        """
        Compute gripper command for force control

        Args:
            measured_force: Current measured contact force

        Returns:
            Gripper position adjustment
        """
        force_error = self.target_force - measured_force

        # Proportional control
        position_adjustment = self.kp * force_error

        # Safety limits
        position_adjustment = np.clip(position_adjustment, -0.01, 0.01)

        return position_adjustment

# Usage example
planner = GraspPlanner()
object_geom = {
    'type': 'cylinder',
    'dimensions': {'diameter': 0.06, 'height': 0.15}
}

grasp = planner.plan_parallel_jaw_grasp(object_geom)
if grasp:
    print(f"Grasp position: {grasp['position']}")
    print(f"Gripper width: {grasp['gripper_width']}")

force_controller = ForceController()
adjustment = force_controller.compute_gripper_command(measured_force=8.0)
print(f"Force control adjustment: {adjustment}")
```

---

## Template 5: Gesture-Commanded Delivery Pipeline

**Use in**: Section 8 (capstone-project.md)
**Complexity**: Complex (~120 lines)

```python
# Complete Gesture-Commanded Delivery System
import numpy as np
from enum import Enum

class TaskState(Enum):
    IDLE = 0
    RECOGNIZING_GESTURE = 1
    LOCALIZING_OBJECT = 2
    NAVIGATING_TO_OBJECT = 3
    GRASPING = 4
    NAVIGATING_TO_DESTINATION = 5
    PLACING = 6
    COMPLETED = 7
    FAILED = 8

class HumanoidDeliverySystem:
    def __init__(self):
        # Initialize subsystems
        self.gesture_recognizer = GestureRecognizer()
        self.vision_system = VisionSystem()
        self.navigation = NavigationController()
        self.manipulation = ManipulationController()

        # State tracking
        self.current_state = TaskState.IDLE
        self.target_object = None
        self.destination = None
        self.retry_count = 0
        self.max_retries = 3

    def execute_delivery_task(self):
        """Execute complete gesture-commanded delivery"""
        try:
            # Step 1: Recognize gesture command
            self.current_state = TaskState.RECOGNIZING_GESTURE
            print("Step 1: Recognizing gesture...")

            gesture_data = self.gesture_recognizer.detect_gesture()
            self.target_object = gesture_data['object']
            self.destination = gesture_data['destination']

            print(f"Recognized: Deliver {self.target_object} to {self.destination}")

            # Step 2: Localize target object
            self.current_state = TaskState.LOCALIZING_OBJECT
            print("Step 2: Localizing object...")

            object_pose = self.vision_system.locate_object(self.target_object)
            if object_pose is None:
                raise Exception(f"Object {self.target_object} not found")

            # Step 3: Navigate to object
            self.current_state = TaskState.NAVIGATING_TO_OBJECT
            print("Step 3: Navigating to object...")

            success = self.navigation.navigate_to(object_pose['position'])
            if not success:
                raise Exception("Navigation to object failed")

            # Step 4: Grasp object
            self.current_state = TaskState.GRASPING
            print("Step 4: Grasping object...")

            success = self.manipulation.grasp_object(object_pose)
            if not success:
                raise Exception("Grasp failed")

            # Step 5: Navigate to destination
            self.current_state = TaskState.NAVIGATING_TO_DESTINATION
            print("Step 5: Navigating to destination...")

            dest_position = self.get_destination_position(self.destination)
            success = self.navigation.navigate_to(dest_position, avoid_obstacles=True)
            if not success:
                raise Exception("Navigation to destination failed")

            # Step 6: Place object
            self.current_state = TaskState.PLACING
            print("Step 6: Placing object...")

            success = self.manipulation.place_object(dest_position)
            if not success:
                raise Exception("Placement failed")

            # Task completed
            self.current_state = TaskState.COMPLETED
            print("✓ Delivery task completed successfully!")

        except Exception as e:
            self.current_state = TaskState.FAILED
            print(f"✗ Task failed: {e}")
            self.handle_failure(e)

    def handle_failure(self, error):
        """Handle task failures with retry logic"""
        self.retry_count += 1

        if self.retry_count < self.max_retries:
            print(f"Retrying task (attempt {self.retry_count}/{self.max_retries})...")

            # Reset to appropriate state based on failure point
            if self.current_state == TaskState.GRASPING:
                # Retry grasp
                self.current_state = TaskState.LOCALIZING_OBJECT
            elif self.current_state == TaskState.NAVIGATING_TO_OBJECT:
                # Re-plan navigation
                self.current_state = TaskState.LOCALIZING_OBJECT

            # Retry execution
            self.execute_delivery_task()
        else:
            print("Max retries exceeded. Requesting human assistance.")
            self.request_human_assistance()

    def request_human_assistance(self):
        """Request human intervention"""
        print("Human assistance required!")
        # In real implementation: send notification, wait for input

    def get_destination_position(self, destination_name):
        """Map destination name to position"""
        destinations = {
            'table': np.array([2.0, 1.0, 0.8]),
            'shelf': np.array([3.0, 0.5, 1.2]),
            'counter': np.array([1.5, 2.0, 0.9])
        }
        return destinations.get(destination_name, np.array([0, 0, 0]))

# Placeholder classes for subsystems
class GestureRecognizer:
    def detect_gesture(self):
        # Simplified: return mock gesture data
        return {'object': 'cup', 'destination': 'table'}

class VisionSystem:
    def locate_object(self, object_name):
        # Simplified: return mock object pose
        return {'position': np.array([1.0, 0.5, 0.5]), 'orientation': np.eye(3)}

class NavigationController:
    def navigate_to(self, position, avoid_obstacles=False):
        print(f"Navigating to {position}")
        return True  # Simplified: always succeeds

class ManipulationController:
    def grasp_object(self, object_pose):
        print("Executing grasp")
        return True  # Simplified: always succeeds

    def place_object(self, position):
        print("Placing object")
        return True  # Simplified: always succeeds

# Main execution
if __name__ == "__main__":
    system = HumanoidDeliverySystem()
    system.execute_delivery_task()
```

---

## Usage Notes

1. **All code is pseudocode**: Simplified for educational clarity, not production-ready
2. **Error handling**: Shown conceptually, real implementation needs more robust handling
3. **ROS 2 integration**: Actual message types and service calls may vary
4. **Isaac Sim integration**: Requires proper setup and configuration
5. **Mathematical accuracy**: Simplified equations for clarity, full implementations need more precision

---

## Integration with Content

- **Template 1** → Section 2, Examples 1-2
- **Template 2** → Section 3, Examples 1-2
- **Template 3** → Section 5, Examples 1-2
- **Template 4** → Section 6, Examples 1-2
- **Template 5** → Section 8, Example 1

Each template should be adapted and explained in the corresponding section with:
- Line-by-line explanation of key concepts
- Discussion of design decisions
- Common pitfalls and how to avoid them
- Extension opportunities for learners
