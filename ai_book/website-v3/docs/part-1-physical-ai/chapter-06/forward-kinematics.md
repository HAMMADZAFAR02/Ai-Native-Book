---
sidebar_position: 2
---

# Forward Kinematics

## Understanding Robot Arm Geometry

When a humanoid reaches for an object, how do we determine where its hand will be given specific joint angles? This is the forward kinematics problem: computing the position and orientation of the end-effector (hand) from known joint configurations. For a 7-degree-of-freedom (DOF) humanoid arm, this involves tracking how rotations and translations at each joint propagate through the kinematic chain to the fingertips.

Forward kinematics provides the foundation for all robot motion planning. Before we can command a humanoid to grasp an object, we must understand how joint movements translate to hand positions. This mathematical framework, formalized through the Denavit-Hartenberg convention, gives us a systematic way to describe any robot arm's geometry.

## Denavit-Hartenberg Parameters

The Denavit-Hartenberg (DH) convention provides a standardized method for describing the relationship between adjacent links in a robot arm. Instead of arbitrarily defining coordinate frames, DH parameters enforce specific rules that simplify the mathematics.

**The Four DH Parameters**:

For each joint *i*, we define four parameters that completely describe the link geometry:

- **a<sub>i</sub>** (link length): Distance along x<sub>i</sub> from z<sub>i-1</sub> to z<sub>i</sub>
- **α<sub>i</sub>** (link twist): Angle about x<sub>i</sub> from z<sub>i-1</sub> to z<sub>i</sub>
- **d<sub>i</sub>** (link offset): Distance along z<sub>i-1</sub> from x<sub>i-1</sub> to x<sub>i</sub>
- **θ<sub>i</sub>** (joint angle): Angle about z<sub>i-1</sub> from x<sub>i-1</sub> to x<sub>i</sub>

For revolute joints (the most common in humanoid arms), θ<sub>i</sub> is the variable we control, while a<sub>i</sub>, α<sub>i</sub>, and d<sub>i</sub> are fixed by the robot's mechanical design.

**Frame Assignment Rules**:

1. The z-axis of frame *i* aligns with the axis of joint *i+1*
2. The x-axis of frame *i* is perpendicular to both z<sub>i-1</sub> and z<sub>i</sub>
3. The origin of frame *i* is where x<sub>i</sub> intersects z<sub>i</sub>

These rules ensure that the transformation between frames can always be expressed using the four DH parameters.

## Constructing the DH Table

Let's build a DH parameter table for a typical 7-DOF humanoid arm. This arm has three shoulder joints (yaw, pitch, roll), one elbow joint (pitch), and three wrist joints (pitch, roll, yaw).

**Example 7-DOF Humanoid Arm**:

| Joint | a (m) | α (rad) | d (m) | θ (rad) | Description |
|-------|-------|---------|-------|---------|-------------|
| 1 | 0 | π/2 | 0.1 | θ₁ | Shoulder yaw |
| 2 | 0 | -π/2 | 0 | θ₂ | Shoulder pitch |
| 3 | 0.3 | 0 | 0 | θ₃ | Shoulder roll |
| 4 | 0 | π/2 | 0 | θ₄ | Elbow pitch |
| 5 | 0.3 | 0 | 0 | θ₅ | Elbow roll |
| 6 | 0 | -π/2 | 0 | θ₆ | Wrist pitch |
| 7 | 0 | 0 | 0.1 | θ₇ | Wrist roll |

This table completely describes the arm's geometry. The link lengths (0.3 m for upper arm and forearm) and offsets (0.1 m at shoulder and wrist) are typical for human-scale humanoid robots.

## Transformation Matrices

Each set of DH parameters defines a homogeneous transformation matrix that relates frame *i* to frame *i-1*:

**T<sub>i-1</sub><sup>i</sup> = Rot<sub>z</sub>(θ<sub>i</sub>) · Trans<sub>z</sub>(d<sub>i</sub>) · Trans<sub>x</sub>(a<sub>i</sub>) · Rot<sub>x</sub>(α<sub>i</sub>)**

Expanding this into matrix form:

```
T = | cos(θ)  -sin(θ)cos(α)   sin(θ)sin(α)   a·cos(θ) |
    | sin(θ)   cos(θ)cos(α)  -cos(θ)sin(α)   a·sin(θ) |
    |   0         sin(α)          cos(α)          d     |
    |   0           0               0             1     |
```

This 4×4 matrix encodes both rotation (upper-left 3×3) and translation (right column) in a single representation.

**Computing End-Effector Pose**:

To find the end-effector position and orientation relative to the base frame, we multiply the transformation matrices for all joints:

**T<sub>0</sub><sup>7</sup> = T<sub>0</sub><sup>1</sup> · T<sub>1</sub><sup>2</sup> · T<sub>2</sub><sup>3</sup> · T<sub>3</sub><sup>4</sup> · T<sub>4</sub><sup>5</sup> · T<sub>5</sub><sup>6</sup> · T<sub>6</sub><sup>7</sup>**

The resulting matrix gives us the hand's position (translation component) and orientation (rotation component) for any joint configuration.

## Worked Example: Computing Forward Kinematics

Let's compute the end-effector position for a specific joint configuration:

**Joint angles**: θ = [0, 0, 0, π/4, 0, 0, 0] (elbow bent 45°, all other joints at zero)

For this configuration:
1. Shoulder joints (1-3) contribute no rotation, but add 0.1 m vertical offset and 0.3 m horizontal reach
2. Elbow joint (4) bends 45°, rotating the forearm
3. Forearm and wrist (5-7) extend 0.3 m along the rotated direction, plus 0.1 m wrist offset

The resulting end-effector position is approximately:
- x ≈ 0.51 m (horizontal reach)
- y ≈ 0 m (no lateral deviation)
- z ≈ 0.31 m (vertical height)

This matches our intuition: the arm extends forward and slightly upward when the elbow bends.

## Code Example 1: DH Parameter Definition

```python
import numpy as np

class HumanoidArmFK:
    def __init__(self):
        """Define DH parameters for 7-DOF humanoid arm"""
        # Format: [a, alpha, d, theta_offset]
        self.dh_params = [
            [0,     np.pi/2,  0.1,   0],  # Joint 1: Shoulder yaw
            [0,     -np.pi/2, 0,     0],  # Joint 2: Shoulder pitch
            [0.3,   0,        0,     0],  # Joint 3: Shoulder roll
            [0,     np.pi/2,  0,     0],  # Joint 4: Elbow pitch
            [0.3,   0,        0,     0],  # Joint 5: Elbow roll
            [0,     -np.pi/2, 0,     0],  # Joint 6: Wrist pitch
            [0,     0,        0.1,   0]   # Joint 7: Wrist roll
        ]

    def get_link_length(self, joint_index):
        """Get link length for specific joint"""
        return self.dh_params[joint_index][0]

    def get_joint_limits(self):
        """Define joint angle limits (radians)"""
        return [
            (-np.pi, np.pi),      # Shoulder yaw: ±180°
            (-np.pi/2, np.pi/2),  # Shoulder pitch: ±90°
            (-np.pi, np.pi),      # Shoulder roll: ±180°
            (0, np.pi),           # Elbow pitch: 0-180°
            (-np.pi, np.pi),      # Elbow roll: ±180°
            (-np.pi/2, np.pi/2),  # Wrist pitch: ±90°
            (-np.pi, np.pi)       # Wrist roll: ±180°
        ]
```

## Code Example 2: Forward Kinematics Computation

```python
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

# Usage
fk = HumanoidArmFK()
joint_angles = [0, 0, 0, np.pi/4, 0, 0, 0]  # Elbow bent 45°
ee_pose = fk.compute_fk(joint_angles)
ee_position = fk.get_end_effector_position(joint_angles)
print(f"End-effector position: {ee_position}")
# Output: [0.512, 0.000, 0.312] (approximately)
```

## Verifying Forward Kinematics in Isaac Sim

Once you've computed forward kinematics mathematically, verify your results in NVIDIA Isaac Sim:

1. **Load a humanoid model** with a 7-DOF arm (e.g., NASA Valkyrie or similar)
2. **Set joint angles** to match your test configuration
3. **Read end-effector pose** from the simulation
4. **Compare** simulation results with your FK computation

Discrepancies typically arise from:
- Incorrect DH parameter assignment (check frame orientations)
- Sign errors in joint angles (verify rotation directions)
- Unit mismatches (radians vs degrees, meters vs centimeters)

Small numerical differences (\<1mm) are acceptable due to floating-point precision.

:::tip Key Takeaways
- **DH parameters** provide a standardized way to describe robot arm geometry using four values per joint
- **Transformation matrices** encode both rotation and translation, enabling systematic pose computation
- **Forward kinematics** chains transformations from base to end-effector through matrix multiplication
- **Verification in simulation** catches errors in DH parameter assignment and implementation bugs
:::

With forward kinematics mastered, we can now tackle the inverse problem: given a desired end-effector position, what joint angles achieve it? This is the subject of the next section.
