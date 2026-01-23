---
sidebar_position: 3
---

# Inverse Kinematics

## The Inverse Problem

Forward kinematics answers: "Where is the hand given these joint angles?" Inverse kinematics (IK) reverses the question: "What joint angles position the hand at this target location?" This is the problem humanoid robots face constantly—when commanded to grasp an object, shake hands, or press a button, they must compute joint configurations that achieve the desired end-effector pose.

Unlike forward kinematics, which has a unique solution (one set of joint angles produces one end-effector pose), inverse kinematics often has multiple solutions or no solution at all. A 7-DOF humanoid arm reaching for a point in space might achieve that position with the elbow up, elbow down, or various intermediate configurations. Conversely, targets outside the arm's reach have no valid solution.

This complexity makes IK computationally challenging. For humanoid robots operating in real-time, we need efficient algorithms that find valid solutions within milliseconds.

## Analytical vs Numerical Methods

**Analytical Solutions**: For specific robot geometries (typically 6-DOF arms with spherical wrists), closed-form equations exist that directly compute joint angles from target poses. These solutions are fast and exact but limited to particular kinematic structures. Most humanoid arms, with 7 or more DOFs, don't have analytical solutions.

**Numerical Solutions**: Iterative algorithms that start with an initial guess and refine it until the end-effector reaches the target (or the algorithm determines no solution exists). These methods work for any robot geometry but require careful tuning to balance speed and accuracy.

For humanoid robotics, numerical methods dominate because:
- Humanoid arms typically have 7 DOFs (redundant for 6-DOF positioning tasks)
- Redundancy enables obstacle avoidance and joint limit satisfaction
- Numerical methods handle constraints (joint limits, singularities) naturally

## Jacobian-Based Inverse Kinematics

The Jacobian matrix relates joint velocities to end-effector velocities. For a 7-DOF arm, the Jacobian J is a 6×7 matrix where:

**ẋ = J(q) · q̇**

- ẋ: End-effector velocity (3 linear + 3 angular = 6 dimensions)
- q̇: Joint velocities (7 dimensions)
- J(q): Jacobian matrix (depends on current joint configuration q)

**Inverse Kinematics via Jacobian Pseudo-Inverse**:

If we want the end-effector to move toward a target, we can compute the required joint velocities:

**q̇ = J<sup>†</sup> · ẋ<sub>desired</sub>**

Where J<sup>†</sup> is the pseudo-inverse of J. For a redundant manipulator (more DOFs than task dimensions), the pseudo-inverse is:

**J<sup>†</sup> = J<sup>T</sup>(JJ<sup>T</sup>)<sup>-1</sup>**

**Iterative Algorithm**:

1. Compute current end-effector position using forward kinematics
2. Calculate position error: Δx = x<sub>target</sub> - x<sub>current</sub>
3. Compute Jacobian J at current configuration
4. Calculate joint velocity: Δq = J<sup>†</sup> · Δx
5. Update joint angles: q ← q + α·Δq (α is step size)
6. Repeat until error is below threshold or max iterations reached

This approach converges to a solution if one exists and the initial guess is reasonable.

## Handling Singularities

Singularities occur when the Jacobian loses rank—certain end-effector motions become impossible regardless of joint velocities. For example, when a humanoid arm is fully extended, it cannot move further outward without first retracting.

At singularities, the Jacobian pseudo-inverse becomes numerically unstable (very large joint velocities for small end-effector motions). This causes erratic behavior and potential joint limit violations.

**Damped Least Squares (Levenberg-Marquardt)**:

Instead of the standard pseudo-inverse, use a damped version:

**J<sup>†</sup> = J<sup>T</sup>(JJ<sup>T</sup> + λ<sup>2</sup>I)<sup>-1</sup>**

The damping factor λ prevents numerical instability near singularities. When far from singularities, λ ≈ 0 and the solution matches the standard pseudo-inverse. Near singularities, λ increases, trading exact tracking for numerical stability.

**Adaptive Damping**: Adjust λ based on the smallest singular value of J. When the manipulability (determinant of JJ<sup>T</sup>) drops below a threshold, increase damping.

## Worked Example: Reaching a Target Position

**Scenario**: 7-DOF humanoid arm at configuration q = [0, 0, 0, 0, 0, 0, 0] (all joints at zero). Target position: [0.4, 0.2, 0.3] meters.

**Iteration 1**:
- Current position (from FK): [0.6, 0, 0.2]
- Error: [-0.2, 0.2, 0.1]
- Compute Jacobian (numerical differentiation)
- Calculate Δq using damped pseudo-inverse
- Update: q ← q + 0.5·Δq (step size 0.5 for stability)

**Iteration 2**:
- Current position: [0.52, 0.08, 0.24]
- Error: [-0.12, 0.12, 0.06]
- Continue iteration...

**Convergence**: After 8-12 iterations, position error typically drops below 1mm threshold.

## Code Example 1: Jacobian Computation

```python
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
            joint_angles: Current joint configuration (7D)
            delta: Small perturbation for numerical derivative

        Returns:
            6x7 Jacobian matrix (3 position + 3 orientation)
        """
        J = np.zeros((6, self.n_joints))

        # Current end-effector pose
        T0 = self.fk.compute_fk(joint_angles)
        p0 = T0[:3, 3]  # Position
        R0 = T0[:3, :3]  # Orientation

        # Compute numerical derivatives
        for i in range(self.n_joints):
            # Perturb joint i
            q_perturbed = joint_angles.copy()
            q_perturbed[i] += delta

            # Compute perturbed pose
            T_perturbed = self.fk.compute_fk(q_perturbed)
            p_perturbed = T_perturbed[:3, 3]
            R_perturbed = T_perturbed[:3, :3]

            # Position Jacobian (first 3 rows)
            J[:3, i] = (p_perturbed - p0) / delta

            # Orientation Jacobian (simplified - angular velocity)
            # Full implementation: use rotation matrix logarithm
            R_diff = R_perturbed @ R0.T
            # Extract axis-angle representation (simplified)
            J[3:, i] = 0  # Placeholder for orientation component

        return J

    def check_singularity(self, J):
        """
        Check if manipulator is near singularity

        Args:
            J: Jacobian matrix

        Returns:
            True if near singularity, False otherwise
        """
        # Compute manipulability (Yoshikawa's measure)
        manipulability = np.sqrt(np.linalg.det(J @ J.T))

        # Threshold for singularity detection
        singularity_threshold = 0.01

        return manipulability < singularity_threshold
```

## Code Example 2: Numerical IK Solver

```python
def solve_ik(self, target_position, initial_guess=None,
             max_iterations=100, tolerance=1e-3):
    """
    Solve inverse kinematics using damped least squares

    Args:
        target_position: Desired end-effector position (3D)
        initial_guess: Initial joint configuration (7D)
        max_iterations: Maximum solver iterations
        tolerance: Convergence threshold (meters)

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

        # Compute Jacobian (position part only for position-only IK)
        J = self.compute_jacobian(q)[:3, :]  # Use only position rows

        # Damped least squares (handles singularities)
        JtJ = J.T @ J
        damped_inverse = np.linalg.inv(JtJ + self.damping * np.eye(self.n_joints))
        J_pinv = damped_inverse @ J.T

        # Update joint angles
        dq = J_pinv @ error
        q += dq * 0.5  # Step size factor for stability

        # Enforce joint limits
        q = self.enforce_joint_limits(q)

    print(f"IK did not converge (error: {error_norm:.4f}m)")
    return q

def enforce_joint_limits(self, joint_angles):
    """Clamp joint angles to valid ranges"""
    limits = self.fk.get_joint_limits()

    for i in range(self.n_joints):
        joint_angles[i] = np.clip(joint_angles[i], limits[i][0], limits[i][1])

    return joint_angles

# Usage
from forward_kinematics import HumanoidArmFK

fk = HumanoidArmFK()
ik = InverseKinematics(fk)

target_pos = np.array([0.4, 0.2, 0.3])  # Desired position
joint_solution = ik.solve_ik(target_pos)

# Verify solution
achieved_pos = fk.get_end_effector_position(joint_solution)
error = np.linalg.norm(target_pos - achieved_pos)
print(f"Joint solution: {joint_solution}")
print(f"Achieved position: {achieved_pos}")
print(f"Position error: {error*1000:.2f}mm")
```

## Troubleshooting Common IK Issues

**Issue**: IK fails to converge (oscillates or diverges)
- **Solution**: Reduce step size (α parameter). Try α = 0.1 to 0.3 for more stable convergence.
- **Solution**: Increase damping factor (λ). Values of 0.01-0.1 typically work well.
- **Solution**: Provide better initial guess. Use current joint configuration or configuration from similar previous target.

**Issue**: Solution violates joint limits
- **Solution**: Enforce limits after each iteration (clamp joint angles).
- **Solution**: Use constrained optimization methods (e.g., sequential quadratic programming).

**Issue**: Multiple solutions exist, algorithm finds unexpected configuration
- **Solution**: Bias toward current configuration by adding regularization term: minimize ||q - q<sub>current</sub>||.
- **Solution**: Use null-space projection to prefer certain joint configurations while achieving target.

**Issue**: Target is unreachable (outside workspace)
- **Solution**: Check if ||target - base|| > sum of link lengths. If true, target is definitely unreachable.
- **Solution**: Return configuration that minimizes distance to target rather than failing completely.

**Issue**: Slow convergence (many iterations required)
- **Solution**: Use analytical IK for initial guess if available for simplified geometry.
- **Solution**: Implement second-order methods (Newton-Raphson) for faster convergence near solution.

:::tip Key Takeaways
- **Inverse kinematics** computes joint angles for desired end-effector poses, often with multiple or no solutions
- **Jacobian-based methods** iteratively refine joint configurations using the relationship between joint and end-effector velocities
- **Damped least squares** prevents numerical instability near singularities by adding regularization
- **Numerical differentiation** enables Jacobian computation for any robot geometry without analytical derivatives
- **Convergence depends** on initial guess quality, step size, damping factor, and proximity to singularities
:::

With forward and inverse kinematics mastered, we can now position humanoid arms precisely. Next, we'll explore dynamics—understanding the forces and torques that cause motion and enable balance control.
