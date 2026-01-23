---
sidebar_position: 4
---

# Dynamics

## From Kinematics to Forces

Kinematics tells us where the robot is and how it moves. Dynamics tells us why—the forces and torques that cause motion. When a humanoid lifts its arm, what torques must the shoulder motors produce? When it walks, how do ground reaction forces affect balance? These questions require understanding the relationship between forces, masses, and accelerations throughout the robot's body.

For humanoid robots, dynamics is critical for three reasons:

**Motor Control**: To move joints at desired velocities and accelerations, we must compute the required torques. This involves accounting for link masses, inertias, gravity, and interaction forces between links.

**Balance and Stability**: Standing and walking require predicting how the robot's center of mass moves in response to joint motions and external forces. Without accurate dynamics models, humanoids cannot maintain balance.

**Energy Efficiency**: Understanding dynamics enables optimization of motions to minimize energy consumption—critical for battery-powered humanoids operating for extended periods.

## Euler-Lagrange Formulation

The Euler-Lagrange approach derives equations of motion from energy considerations. It's elegant and systematic, making it ideal for deriving dynamics equations symbolically.

**The Lagrangian**: L = T - V

Where:
- T: Total kinetic energy (translational + rotational)
- V: Total potential energy (gravitational)

For a humanoid with n joints, the Lagrangian depends on joint positions q, velocities q̇, and time t.

**Euler-Lagrange Equations**:

For each joint i:

**d/dt(∂L/∂q̇ᵢ) - ∂L/∂qᵢ = τᵢ**

Where τᵢ is the torque applied at joint i.

**Kinetic Energy**: For a multi-link robot, kinetic energy includes contributions from each link:

**T = ½ Σᵢ (mᵢv̇ᵢ² + ωᵢᵀIᵢωᵢ)**

- mᵢ: Mass of link i
- vᵢ: Linear velocity of link i's center of mass
- ωᵢ: Angular velocity of link i
- Iᵢ: Inertia tensor of link i

**Potential Energy**: For a humanoid in a gravitational field:

**V = Σᵢ mᵢg·hᵢ**

Where hᵢ is the height of link i's center of mass.

**Resulting Dynamics Equation**:

After applying the Euler-Lagrange equations and simplifying, we get:

**M(q)q̈ + C(q,q̇)q̇ + G(q) = τ**

Where:
- M(q): Mass/inertia matrix (n×n, configuration-dependent)
- C(q,q̇): Coriolis and centrifugal terms
- G(q): Gravity vector
- τ: Joint torques

This equation relates joint accelerations to applied torques, accounting for all dynamic effects.

## Newton-Euler Recursive Algorithm

While Euler-Lagrange is elegant for symbolic derivation, the Newton-Euler algorithm is more efficient for numerical computation. It exploits the kinematic chain structure to compute dynamics recursively.

**Forward Recursion** (base to end-effector):

Starting from the base, propagate velocities and accelerations through the kinematic chain:

1. **Angular velocity**: ωᵢ = ωᵢ₋₁ + q̇ᵢzᵢ
2. **Angular acceleration**: ω̇ᵢ = ω̇ᵢ₋₁ + q̈ᵢzᵢ + ωᵢ₋₁ × q̇ᵢzᵢ
3. **Linear acceleration**: v̇ᵢ = v̇ᵢ₋₁ + ω̇ᵢ × rᵢ + ωᵢ × (ωᵢ × rᵢ)

Where zᵢ is the joint axis and rᵢ is the position vector from joint i-1 to joint i.

**Backward Recursion** (end-effector to base):

Starting from the end-effector, propagate forces and torques back to the base:

1. **Force on link i**: fᵢ = mᵢv̇ᵢ + fᵢ₊₁
2. **Torque on link i**: nᵢ = Iᵢω̇ᵢ + ωᵢ × (Iᵢωᵢ) + nᵢ₊₁ + rᵢ × fᵢ₊₁

The joint torque τᵢ is the component of nᵢ along the joint axis zᵢ.

**Computational Efficiency**: Newton-Euler is O(n) complexity (linear in number of joints), while naive Euler-Lagrange implementation is O(n⁴). For real-time control of humanoids with 30+ joints, this efficiency matters.

## Center of Mass Calculation

The center of mass (COM) is the weighted average position of all link masses. For humanoid balance, the COM must stay within the support polygon (the convex hull of ground contact points).

**COM Position**:

**r<sub>COM</sub> = (Σᵢ mᵢrᵢ) / (Σᵢ mᵢ)**

Where rᵢ is the position of link i's center of mass in the world frame.

**COM Velocity and Acceleration**:

Taking derivatives:

**v<sub>COM</sub> = (Σᵢ mᵢvᵢ) / M<sub>total</sub>**

**a<sub>COM</sub> = (Σᵢ mᵢaᵢ) / M<sub>total</sub>**

These quantities are essential for balance control—we need to predict where the COM will be based on planned joint motions.

## Stability Analysis for Humanoids

**Static Stability**: A humanoid is statically stable if its COM projection onto the ground plane lies within the support polygon. For a standing humanoid with feet side-by-side, the support polygon is roughly rectangular.

**Stability Margin**: Distance from COM projection to the nearest edge of the support polygon. Larger margins provide more robustness to disturbances.

**Dynamic Stability**: During walking, the COM projection may temporarily leave the support polygon. Dynamic stability requires that the robot can recover balance through appropriate foot placement and joint motions.

The Zero-Moment Point (ZMP), which we'll explore in the next section, provides a more sophisticated stability criterion for dynamic motions.

## Worked Example: Dynamics for Simple Humanoid Model

Consider a simplified 2-link humanoid leg (thigh + shin) with:
- Thigh: length 0.4m, mass 5kg
- Shin: length 0.4m, mass 3kg
- Hip joint at origin, knee joint at 0.4m height

**Configuration**: Hip angle θ₁ = 30°, knee angle θ₂ = 45°

**Step 1**: Compute link COM positions using forward kinematics
- Thigh COM: [0.2cos(30°), 0.2sin(30°)] = [0.173, 0.100]
- Shin COM: [0.4cos(30°) + 0.2cos(75°), 0.4sin(30°) + 0.2sin(75°)] = [0.398, 0.393]

**Step 2**: Compute overall COM
- r<sub>COM</sub> = (5kg × [0.173, 0.100] + 3kg × [0.398, 0.393]) / 8kg
- r<sub>COM</sub> = [0.257, 0.210]

**Step 3**: Compute gravity torques
- τ<sub>hip</sub> = 5kg × 9.81m/s² × 0.2m × cos(30°) + 3kg × 9.81m/s² × (0.4m × cos(30°) + 0.2m × cos(75°))
- τ<sub>hip</sub> ≈ 42.5 Nm

This torque must be provided by the hip motor to hold the leg in this configuration against gravity.

## Code Example 1: Center of Mass Calculation

```python
import numpy as np

class HumanoidDynamics:
    def __init__(self, fk_solver):
        self.fk = fk_solver

        # Link masses (kg) for 7-DOF arm
        self.link_masses = [2.0, 1.5, 1.0, 0.8, 0.6, 0.4, 0.2]

        # Link COM positions relative to joint (meters)
        self.link_com_offsets = [
            [0, 0, 0.05],    # Shoulder yaw
            [0, 0, 0],       # Shoulder pitch
            [0.15, 0, 0],    # Shoulder roll (mid-upper arm)
            [0, 0, 0],       # Elbow pitch
            [0.15, 0, 0],    # Elbow roll (mid-forearm)
            [0, 0, 0],       # Wrist pitch
            [0, 0, 0.05]     # Wrist roll
        ]

    def compute_link_com_positions(self, joint_angles):
        """
        Compute world-frame positions of each link's center of mass

        Args:
            joint_angles: Current joint configuration (7D)

        Returns:
            List of 3D COM positions for each link
        """
        com_positions = []

        for i in range(len(joint_angles)):
            # Get transformation to joint i
            T = self.fk.compute_fk(joint_angles[:i+1])

            # Transform link COM offset to world frame
            com_offset_homogeneous = np.append(self.link_com_offsets[i], 1)
            com_world = T @ com_offset_homogeneous
            com_positions.append(com_world[:3])

        return com_positions

    def compute_total_com(self, joint_angles):
        """
        Compute overall center of mass for the arm

        Args:
            joint_angles: Current joint configuration (7D)

        Returns:
            3D position of total COM
        """
        link_coms = self.compute_link_com_positions(joint_angles)
        total_mass = sum(self.link_masses)

        # Weighted average of link COMs
        total_com = np.zeros(3)
        for i, com in enumerate(link_coms):
            total_com += self.link_masses[i] * com

        total_com /= total_mass

        return total_com

    def compute_stability_margin(self, com_position, support_polygon):
        """
        Compute distance from COM projection to support polygon edge

        Args:
            com_position: 3D COM position
            support_polygon: List of 2D points defining support region

        Returns:
            Minimum distance to polygon edge (meters)
        """
        com_projection = com_position[:2]  # Project to ground plane

        # Compute distance to each edge (simplified)
        min_distance = float('inf')
        for i in range(len(support_polygon)):
            p1 = support_polygon[i]
            p2 = support_polygon[(i+1) % len(support_polygon)]

            # Distance from point to line segment
            distance = self.point_to_segment_distance(com_projection, p1, p2)
            min_distance = min(min_distance, distance)

        return min_distance

    def point_to_segment_distance(self, point, seg_start, seg_end):
        """Compute distance from point to line segment"""
        # Vector from seg_start to seg_end
        seg_vec = seg_end - seg_start
        seg_length = np.linalg.norm(seg_vec)

        if seg_length == 0:
            return np.linalg.norm(point - seg_start)

        # Project point onto line
        t = np.dot(point - seg_start, seg_vec) / (seg_length ** 2)
        t = np.clip(t, 0, 1)  # Clamp to segment

        projection = seg_start + t * seg_vec
        return np.linalg.norm(point - projection)
```

## Code Example 2: Dynamics Equation Implementation

```python
def compute_gravity_torques(self, joint_angles):
    """
    Compute gravity compensation torques (simplified Newton-Euler)

    Args:
        joint_angles: Current joint configuration (7D)

    Returns:
        7D vector of gravity torques
    """
    g = 9.81  # Gravity (m/s²)
    gravity_torques = np.zeros(len(joint_angles))

    # Get link COM positions
    link_coms = self.compute_link_com_positions(joint_angles)

    # For each joint, compute torque due to gravity on all subsequent links
    for i in range(len(joint_angles)):
        torque = 0

        # Sum contributions from link i and all subsequent links
        for j in range(i, len(joint_angles)):
            # Moment arm: perpendicular distance from joint axis to COM
            joint_pos = self.fk.compute_fk(joint_angles[:i+1])[:3, 3]
            com_pos = link_coms[j]

            # Simplified: assume joint axis is z-axis
            moment_arm = np.linalg.norm(com_pos[:2] - joint_pos[:2])

            # Gravity torque
            torque += self.link_masses[j] * g * moment_arm

        gravity_torques[i] = torque

    return gravity_torques

def compute_required_torques(self, joint_angles, joint_velocities,
                            joint_accelerations):
    """
    Compute required joint torques for desired motion (simplified)

    Args:
        joint_angles: Current configuration (7D)
        joint_velocities: Current velocities (7D)
        joint_accelerations: Desired accelerations (7D)

    Returns:
        Required joint torques (7D)
    """
    # Gravity compensation
    tau_gravity = self.compute_gravity_torques(joint_angles)

    # Inertial torques (simplified - assumes diagonal mass matrix)
    # Full implementation: compute M(q) matrix
    link_inertias = [0.1, 0.08, 0.05, 0.03, 0.02, 0.01, 0.005]  # kg·m²
    tau_inertia = np.array(link_inertias) * joint_accelerations

    # Total required torque
    tau_total = tau_gravity + tau_inertia

    return tau_total

# Usage
dynamics = HumanoidDynamics(fk)
joint_angles = np.array([0, 0, 0, np.pi/4, 0, 0, 0])

# Compute COM
com = dynamics.compute_total_com(joint_angles)
print(f"Center of mass: {com}")

# Compute gravity torques
tau_g = dynamics.compute_gravity_torques(joint_angles)
print(f"Gravity torques: {tau_g}")

# Check stability
support_polygon = [np.array([0, -0.1]), np.array([0, 0.1]),
                   np.array([0.2, 0.1]), np.array([0.2, -0.1])]
margin = dynamics.compute_stability_margin(com, support_polygon)
print(f"Stability margin: {margin*100:.1f}cm")
```

:::tip Key Takeaways
- **Euler-Lagrange formulation** derives dynamics from energy (kinetic - potential), elegant for symbolic derivation
- **Newton-Euler algorithm** computes dynamics recursively with O(n) complexity, efficient for real-time control
- **Dynamics equation** M(q)q̈ + C(q,q̇)q̇ + G(q) = τ relates joint torques to accelerations
- **Center of mass** position determines stability—must stay within support polygon for balance
- **Gravity compensation** requires computing torques that counteract gravitational forces on all links
:::

With dynamics mastered, we can now predict how forces cause motion and compute the torques needed for desired movements. Next, we'll apply these principles to the defining challenge of humanoid robotics: bipedal locomotion and balance control.
