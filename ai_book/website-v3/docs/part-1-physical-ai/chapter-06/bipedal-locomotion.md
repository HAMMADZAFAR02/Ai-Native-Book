---
sidebar_position: 5
---

# Bipedal Locomotion and Balance

## The Challenge of Walking on Two Legs

Walking seems effortless to humans, but it's one of the most complex control problems in robotics. Every step involves a controlled fall—the robot shifts its weight forward, lifts one foot, swings it ahead, and catches itself before toppling over. This cycle repeats continuously, requiring precise coordination of 12+ leg joints while maintaining balance against gravity, inertia, and external disturbances.

Unlike statically stable quadrupeds or wheeled robots, bipedal humanoids operate in a state of dynamic stability. At any instant during walking, the robot may be unstable if frozen in place, but the forward motion and planned foot placements ensure overall balance. This requires predictive control—the robot must anticipate where its center of mass will be several steps ahead and plan accordingly.

The reward for mastering bipedal locomotion is significant: humanoids can navigate stairs, step over obstacles, and traverse terrain designed for human feet. But achieving robust, energy-efficient walking remains an active research challenge, with solutions ranging from model-based ZMP control to learning-based approaches.

## Zero-Moment Point (ZMP) Theory

The Zero-Moment Point provides a mathematical criterion for dynamic balance during walking. The ZMP is the point on the ground where the net moment from ground reaction forces equals zero. For a humanoid to remain balanced, the ZMP must stay within the support polygon (the convex hull of all ground contact points).

**ZMP Definition**:

For a humanoid with total mass M and center of mass at position (x<sub>COM</sub>, y<sub>COM</sub>, z<sub>COM</sub>), the ZMP coordinates are:

**x<sub>ZMP</sub> = (Σᵢ mᵢ(z̈ᵢ + g)xᵢ - Σᵢ mᵢẍᵢzᵢ) / (Σᵢ mᵢ(z̈ᵢ + g))**

**y<sub>ZMP</sub> = (Σᵢ mᵢ(z̈ᵢ + g)yᵢ - Σᵢ mᵢÿᵢzᵢ) / (Σᵢ mᵢ(z̈ᵢ + g))**

Where the sums are over all links i, with masses mᵢ, positions (xᵢ, yᵢ, zᵢ), and accelerations (ẍᵢ, ÿᵢ, z̈ᵢ).

**Simplified ZMP for Walking**:

For a humanoid walking on flat ground with COM height h, the ZMP simplifies to:

**x<sub>ZMP</sub> = x<sub>COM</sub> - (h/g)ẍ<sub>COM</sub>**

**y<sub>ZMP</sub> = y<sub>COM</sub> - (h/g)ÿ<sub>COM</sub>**

This reveals the key insight: ZMP depends on both COM position and acceleration. Faster accelerations push the ZMP further from the COM projection, requiring larger support polygons for stability.

**Stability Criterion**:

A humanoid is dynamically stable if and only if the ZMP lies strictly inside the support polygon. If the ZMP reaches the polygon boundary, the robot begins to tip. If it moves outside, the robot is falling and cannot recover without taking a step.

## Gait Generation Strategies

**Walking Gait Phases**:

A complete walking cycle consists of:

1. **Double Support**: Both feet on ground (10-20% of cycle)
2. **Single Support**: One foot on ground, other swinging (30-40% of cycle)
3. **Double Support**: Both feet on ground again (10-20% of cycle)
4. **Single Support**: Opposite foot swinging (30-40% of cycle)

During single support, the support polygon shrinks to the area of one foot, making balance more challenging.

**ZMP-Based Gait Generation**:

The standard approach plans a ZMP trajectory that stays safely within the support polygon, then computes the COM trajectory that produces this ZMP:

1. **Define footstep sequence**: Specify foot placement positions and timing
2. **Plan ZMP trajectory**: Create smooth ZMP path within support polygons
3. **Compute COM trajectory**: Solve for COM motion that achieves desired ZMP
4. **Generate joint trajectories**: Use inverse kinematics to compute joint angles

**Preview Control**:

Preview control improves walking stability by looking ahead at future ZMP references. Instead of tracking only the current ZMP target, the controller considers the next N steps, enabling smoother transitions and better disturbance rejection.

The preview control law computes COM acceleration as:

**ẍ<sub>COM</sub> = -K<sub>p</sub>e<sub>ZMP</sub> - K<sub>d</sub>ė<sub>ZMP</sub> + Σⱼ₌₀ᴺ K<sub>p,j</sub>e<sub>ZMP,future,j</sub>**

Where e<sub>ZMP</sub> is the current ZMP tracking error and e<sub>ZMP,future,j</sub> are future errors.

:::info Did You Know?
Honda's ASIMO was one of the first humanoids to demonstrate smooth, natural walking using ZMP-based control. ASIMO could walk at 2.7 km/h, climb stairs, and even run (briefly achieving flight phase with both feet off the ground). Its success validated ZMP theory for practical humanoid locomotion.
:::

## Balance Control Strategies

When disturbances threaten balance, humanoids employ three primary strategies:

**Ankle Strategy**: For small disturbances, adjust ankle torques to shift the ZMP without moving the feet. This works when the ZMP can be brought back within the support polygon through ankle rotation alone. Fast and energy-efficient, but limited to small perturbations.

**Hip Strategy**: For moderate disturbances, rotate the hip to shift the COM position rapidly. This generates larger ZMP changes than ankle strategy but requires coordinating multiple joints. Used when ankle strategy alone is insufficient.

**Stepping Strategy**: For large disturbances where the ZMP cannot be kept within the current support polygon, take a step to create a new support polygon that includes the ZMP. This is the most robust strategy but requires time to execute and plan foot placement.

**Capture Point Theory**:

The capture point (also called capture region) is the set of foot placements that allow the robot to come to a complete stop without falling. If the robot can step to its capture point, it can recover balance. This provides a criterion for when stepping is necessary and where to step.

## Worked Example: Simple Walking Gait

**Scenario**: Humanoid with 1m leg length, 50kg mass, COM at 0.9m height. Plan a single step forward of 0.3m.

**Step 1**: Define support polygon
- Initial: Both feet at [0, ±0.1] (20cm wide stance)
- Single support: Right foot at [0, 0.1] (foot is 20cm × 10cm)
- Final: Both feet at [0, ±0.1] and [0.3, ±0.1]

**Step 2**: Plan ZMP trajectory
- t = 0-0.2s: ZMP at [0, 0] (double support, shift weight)
- t = 0.2-0.8s: ZMP at [0, 0.05] (single support on right foot)
- t = 0.8-1.0s: ZMP at [0.15, 0] (double support, center between feet)

**Step 3**: Compute required COM trajectory
Using simplified ZMP equation with h = 0.9m, g = 9.81 m/s²:

For ZMP at [0, 0.05] during single support, if COM is at [0.1, 0.05]:
- x<sub>ZMP</sub> = 0.1 - (0.9/9.81)ẍ<sub>COM</sub> = 0
- ẍ<sub>COM</sub> = 1.09 m/s²

This acceleration moves the COM forward while keeping ZMP within the right foot.

**Step 4**: Generate swing foot trajectory
- Lift left foot 5cm (clearance height)
- Swing forward 30cm in 0.6s
- Lower to ground at [0.3, -0.1]

## Code Example 1: ZMP Calculation

```python
import numpy as np

class BipedalController:
    def __init__(self, total_mass, com_height):
        self.mass = total_mass
        self.h = com_height
        self.g = 9.81

    def compute_zmp(self, com_position, com_acceleration):
        """
        Compute ZMP from COM state (simplified for flat ground)

        Args:
            com_position: [x, y, z] COM position (meters)
            com_acceleration: [ax, ay, az] COM acceleration (m/s²)

        Returns:
            [x_zmp, y_zmp] ZMP position on ground plane
        """
        x_com, y_com, z_com = com_position
        ax, ay, az = com_acceleration

        # Simplified ZMP formula for flat ground
        x_zmp = x_com - (self.h / self.g) * ax
        y_zmp = y_com - (self.h / self.g) * ay

        return np.array([x_zmp, y_zmp])

    def check_stability(self, zmp, support_polygon):
        """
        Check if ZMP is within support polygon

        Args:
            zmp: [x, y] ZMP position
            support_polygon: List of [x, y] vertices defining support region

        Returns:
            True if stable, False if unstable
        """
        # Use point-in-polygon test
        return self.point_in_polygon(zmp, support_polygon)

    def point_in_polygon(self, point, polygon):
        """Ray casting algorithm for point-in-polygon test"""
        x, y = point
        n = len(polygon)
        inside = False

        p1x, p1y = polygon[0]
        for i in range(1, n + 1):
            p2x, p2y = polygon[i % n]
            if y > min(p1y, p2y):
                if y <= max(p1y, p2y):
                    if x <= max(p1x, p2x):
                        if p1y != p2y:
                            xinters = (y - p1y) * (p2x - p1x) / (p2y - p1y) + p1x
                        if p1x == p2x or x <= xinters:
                            inside = not inside
            p1x, p1y = p2x, p2y

        return inside

    def compute_stability_margin(self, zmp, support_polygon):
        """
        Compute minimum distance from ZMP to support polygon edge

        Args:
            zmp: [x, y] ZMP position
            support_polygon: List of [x, y] vertices

        Returns:
            Distance to nearest edge (meters)
        """
        min_distance = float('inf')

        for i in range(len(support_polygon)):
            p1 = support_polygon[i]
            p2 = support_polygon[(i + 1) % len(support_polygon)]

            # Distance from ZMP to edge
            distance = self.point_to_segment_distance(zmp, p1, p2)
            min_distance = min(min_distance, distance)

        return min_distance

    def point_to_segment_distance(self, point, seg_start, seg_end):
        """Compute distance from point to line segment"""
        seg_vec = np.array(seg_end) - np.array(seg_start)
        seg_length = np.linalg.norm(seg_vec)

        if seg_length == 0:
            return np.linalg.norm(np.array(point) - np.array(seg_start))

        t = np.dot(np.array(point) - np.array(seg_start), seg_vec) / (seg_length ** 2)
        t = np.clip(t, 0, 1)

        projection = np.array(seg_start) + t * seg_vec
        return np.linalg.norm(np.array(point) - projection)
```

## Code Example 2: Walking Controller Implementation

```python
class WalkingController:
    def __init__(self, bipedal_controller):
        self.bc = bipedal_controller
        self.step_duration = 1.0  # seconds per step
        self.step_length = 0.3    # meters
        self.com_height = 0.9     # meters

    def plan_step(self, current_com, target_position):
        """
        Plan a single walking step

        Args:
            current_com: [x, y, z] current COM position
            target_position: [x, y] target position on ground

        Returns:
            Dictionary with COM trajectory, ZMP trajectory, foot trajectory
        """
        # Time discretization
        dt = 0.01
        t = np.arange(0, self.step_duration, dt)
        n_steps = len(t)

        # Initialize trajectories
        com_traj = np.zeros((n_steps, 3))
        zmp_traj = np.zeros((n_steps, 2))

        # Phase 1: Double support (0-20% of cycle)
        phase1_end = int(0.2 * n_steps)
        for i in range(phase1_end):
            # Shift ZMP from center to right foot
            alpha = i / phase1_end
            zmp_traj[i] = [0, 0.05 * alpha]
            com_traj[i] = current_com

        # Phase 2: Single support (20-80% of cycle)
        phase2_end = int(0.8 * n_steps)
        for i in range(phase1_end, phase2_end):
            # ZMP stays at right foot
            zmp_traj[i] = [0, 0.05]

            # COM moves forward
            progress = (i - phase1_end) / (phase2_end - phase1_end)
            com_traj[i, 0] = current_com[0] + self.step_length * progress
            com_traj[i, 1] = current_com[1]
            com_traj[i, 2] = self.com_height

        # Phase 3: Double support (80-100% of cycle)
        for i in range(phase2_end, n_steps):
            # Shift ZMP to center between feet
            alpha = (i - phase2_end) / (n_steps - phase2_end)
            zmp_traj[i] = [self.step_length / 2, 0.05 * (1 - alpha)]
            com_traj[i] = [current_com[0] + self.step_length, current_com[1], self.com_height]

        # Compute COM velocities and accelerations
        com_vel = np.gradient(com_traj, dt, axis=0)
        com_acc = np.gradient(com_vel, dt, axis=0)

        # Generate swing foot trajectory
        swing_foot_traj = self.plan_swing_trajectory(t, phase1_end, phase2_end)

        return {
            'time': t,
            'com_position': com_traj,
            'com_velocity': com_vel,
            'com_acceleration': com_acc,
            'zmp_reference': zmp_traj,
            'swing_foot': swing_foot_traj
        }

    def plan_swing_trajectory(self, t, start_idx, end_idx):
        """Generate swing foot trajectory with clearance"""
        n_steps = len(t)
        swing_traj = np.zeros((n_steps, 3))

        clearance_height = 0.05  # 5cm foot clearance

        for i in range(start_idx, end_idx):
            progress = (i - start_idx) / (end_idx - start_idx)

            # Forward motion
            swing_traj[i, 0] = self.step_length * progress

            # Lateral position (left foot)
            swing_traj[i, 1] = -0.1

            # Vertical motion (parabolic trajectory)
            swing_traj[i, 2] = 4 * clearance_height * progress * (1 - progress)

        return swing_traj

    def execute_step(self, step_plan):
        """
        Execute planned step with ZMP feedback control

        Args:
            step_plan: Dictionary from plan_step()

        Returns:
            Success status and final COM position
        """
        # Extract trajectories
        com_ref = step_plan['com_position']
        zmp_ref = step_plan['zmp_reference']

        # Control gains
        Kp = 100.0  # Proportional gain
        Kd = 20.0   # Derivative gain

        # Simulate execution (in practice, this runs on real robot)
        for i in range(len(step_plan['time'])):
            # Compute actual ZMP from current COM state
            zmp_actual = self.bc.compute_zmp(
                com_ref[i],
                step_plan['com_acceleration'][i]
            )

            # ZMP tracking error
            zmp_error = zmp_ref[i] - zmp_actual

            # Feedback control (adjust COM acceleration)
            correction = Kp * zmp_error

            # Check stability
            support_polygon = self.get_current_support_polygon(i, len(step_plan['time']))
            is_stable = self.bc.check_stability(zmp_actual, support_polygon)

            if not is_stable:
                print(f"Warning: Unstable at t={step_plan['time'][i]:.2f}s")
                return False, com_ref[i]

        return True, com_ref[-1]

    def get_current_support_polygon(self, step_idx, total_steps):
        """Get support polygon for current gait phase"""
        phase1_end = int(0.2 * total_steps)
        phase2_end = int(0.8 * total_steps)

        if step_idx < phase1_end or step_idx >= phase2_end:
            # Double support: both feet
            return [
                [0, -0.1], [0, 0.1],
                [0.3, 0.1], [0.3, -0.1]
            ]
        else:
            # Single support: right foot only
            return [
                [0, 0], [0, 0.1],
                [0.2, 0.1], [0.2, 0]
            ]

# Usage
bc = BipedalController(total_mass=50, com_height=0.9)
wc = WalkingController(bc)

# Plan and execute a step
current_com = np.array([0, 0, 0.9])
target = np.array([0.3, 0])

step_plan = wc.plan_step(current_com, target)
success, final_com = wc.execute_step(step_plan)

print(f"Step execution: {'Success' if success else 'Failed'}")
print(f"Final COM: {final_com}")
```

:::tip Key Takeaways
- **Zero-Moment Point (ZMP)** must stay within the support polygon for dynamic stability during walking
- **Gait generation** involves planning footsteps, ZMP trajectory, COM trajectory, and joint motions in sequence
- **Balance strategies** (ankle, hip, stepping) provide hierarchical responses to disturbances of increasing magnitude
- **Preview control** improves walking by considering future ZMP references, enabling smoother and more stable gaits
- **Capture point theory** determines when and where to step for balance recovery
:::

With bipedal locomotion mastered, humanoids can navigate human environments. Next, we'll explore manipulation and grasping—enabling humanoids to interact with objects using their hands.
