---
title: "4. Physics Simulation"
sidebar_position: 5
---

# Understanding Physics Simulation

Your robot exists in Gazebo's virtual world, but what makes it behave realistically? The answer is **physics simulation**—the continuous calculation of forces, velocities, collisions, and motion that makes virtual objects act like real ones. Understanding how Gazebo simulates physics helps you tune your robot for realistic behavior and debug unexpected motion.

## How Physics Simulation Works

Gazebo uses a physics engine (by default, ODE - Open Dynamics Engine) that runs in a loop:

1. **Calculate forces**: Gravity pulls objects down, motors apply torque to joints, friction resists motion
2. **Update velocities**: Forces cause acceleration, which changes velocity
3. **Update positions**: Velocities move objects to new positions
4. **Detect collisions**: Check if any objects overlap
5. **Resolve collisions**: Apply forces to separate overlapping objects and simulate bouncing
6. **Repeat**: Run this loop many times per second (typically 1000 Hz)

This loop runs independently of the visual rendering. You might see 30 frames per second on screen, but the physics engine is calculating 1000 steps per second internally. This high update rate ensures smooth, stable motion.

## Gravity: The Constant Force

By default, Gazebo applies Earth's gravity: 9.81 m/s² downward (negative Z direction). This is why objects fall when you spawn them in the air. Gravity affects all objects with mass, pulling them toward the ground plane.

You can verify gravity is working by spawning your robot above the ground:

```bash
ros2 run gazebo_ros spawn_entity.py -entity my_robot -file ~/my_robot.urdf -z 1.0
```

The robot should fall and land on its wheels (or bounce slightly depending on material properties). If it floats or falls too slowly, gravity might be misconfigured in the world file.

## Friction: Resistance to Motion

**Friction** determines how much surfaces resist sliding against each other. High friction means objects grip well (like rubber on asphalt); low friction means they slide easily (like ice on ice).

In URDF, friction is specified in the `<collision>` element using the `<surface>` tag:

```xml
<collision>
  <geometry>
    <cylinder radius="0.1" length="0.05"/>
  </geometry>
  <surface>
    <friction>
      <ode>
        <mu>1.0</mu>   <!-- Friction coefficient (0 = frictionless, 1+ = high grip) -->
        <mu2>1.0</mu2> <!-- Friction in perpendicular direction -->
      </ode>
    </friction>
  </surface>
</collision>
```

**Friction coefficients** (`mu` and `mu2`) typically range from 0 (perfectly slippery) to 2 (very grippy). For robot wheels:
- **Rubber on concrete**: mu ≈ 1.0 (good traction)
- **Plastic on wood**: mu ≈ 0.3 (moderate slip)
- **Metal on ice**: mu ≈ 0.05 (very slippery)

If your robot's wheels spin without moving forward, friction is too low. If it can't turn smoothly, friction might be too high. Experiment with values between 0.5 and 1.5 to find realistic behavior.

**Troubleshooting: Robot Slides Uncontrollably**
If your robot slides across the floor when it should stop, check the friction coefficients on the wheels and caster. The caster wheel especially needs low friction (around 0.1) to allow smooth omnidirectional rolling. If all wheels have high friction, the robot will resist turning and may tip over instead of rotating.

## Mass and Inertia: Resistance to Motion Changes

**Mass** determines how much force is needed to accelerate an object. A 10 kg robot requires twice as much force to reach the same speed as a 5 kg robot. Mass is straightforward—just specify it in kilograms in the `<inertial>` element.

**Inertia** is more subtle. It describes how difficult it is to change an object's rotation. The inertia tensor has six values (ixx, iyy, izz, ixy, ixz, iyz) that describe rotational resistance around and between the X, Y, and Z axes.

For simple shapes, you can calculate inertia using standard formulas:

**Box** (width w, depth d, height h, mass m):
```
ixx = (m/12) * (d² + h²)
iyy = (m/12) * (w² + h²)
izz = (m/12) * (w² + d²)
ixy = ixz = iyz = 0
```

**Cylinder** (radius r, length l, mass m, axis along Z):
```
ixx = iyy = (m/12) * (3r² + l²)
izz = (m/2) * r²
ixy = ixz = iyz = 0
```

**Sphere** (radius r, mass m):
```
ixx = iyy = izz = (2/5) * m * r²
ixy = ixz = iyz = 0
```

Here's an example for a 5 kg box (0.6m × 0.4m × 0.2m):

```xml
<inertial>
  <mass value="5.0"/>
  <inertia
    ixx="0.1"   <!-- (5/12) * (0.4² + 0.2²) = 0.1 -->
    iyy="0.17"  <!-- (5/12) * (0.6² + 0.2²) = 0.167 -->
    izz="0.23"  <!-- (5/12) * (0.6² + 0.4²) = 0.233 -->
    ixy="0.0" ixz="0.0" iyz="0.0"/>
</inertial>
```

:::tip Calculating Inertia for Common Shapes
For boxes, cylinders, and spheres, use the formulas above. For complex shapes, CAD software (SolidWorks, Fusion 360) can compute inertia automatically from 3D models. If you're unsure, start with approximate values—slightly wrong inertia won't break your simulation, but zero or extremely small values will cause instability.
:::

**Troubleshooting: Robot Spins Too Easily or Feels Sluggish**
If your robot rotates unrealistically fast when turning, the inertia values (especially izz, which resists rotation around the vertical axis) are too small. Increase them by 2-5x. If the robot feels sluggish and slow to respond, inertia might be too high. Realistic values for a small mobile robot's chassis are typically in the range 0.1 to 1.0 kg⋅m².

## Collision Detection and Response

Gazebo continuously checks if collision geometries overlap. When a collision is detected, the physics engine applies forces to separate the objects and simulate realistic contact.

**Collision geometry** should be simpler than visual geometry for performance. A detailed robot mesh might have thousands of triangles, but its collision geometry could be just a few boxes and cylinders. Gazebo can handle complex collision meshes, but simpler shapes run faster and are more stable.

When two objects collide:
1. **Penetration depth** is calculated (how far they overlap)
2. **Contact forces** push them apart
3. **Friction** resists sliding at the contact point
4. **Restitution** (bounciness) determines if they bounce apart

You can set restitution in the `<surface>` element:

```xml
<surface>
  <bounce>
    <restitution_coefficient>0.5</restitution_coefficient>  <!-- 0 = no bounce, 1 = perfect bounce -->
  </bounce>
</surface>
```

Most robots use low restitution (0.0 to 0.2) because you don't want them bouncing around. Balls or projectiles might use higher values (0.7 to 0.9).

## Tuning for Realism

Getting realistic physics requires balancing several parameters:

1. **Start with real-world values**: Use actual masses, dimensions, and material properties when possible
2. **Test incrementally**: Change one parameter at a time and observe the effect
3. **Watch for instability**: Vibration, jittering, or objects passing through each other indicate physics problems
4. **Adjust friction first**: This has the biggest impact on mobile robot behavior
5. **Verify inertia**: Use the formulas above or CAD-computed values
6. **Check collision geometry**: Ensure it's simple and doesn't have tiny gaps or overlaps

**Troubleshooting: Physics Instability (Jittering, Explosions)**
If your robot vibrates, bounces uncontrollably, or flies apart, the physics engine is unstable. Common fixes: (1) Increase the mass of all links (minimum 0.1 kg); (2) Increase inertia values by 10x; (3) Simplify collision geometry (remove tiny features); (4) Reduce the physics update rate in the world file (from 1000 Hz to 500 Hz); (5) Check that no collision geometries overlap at spawn time.

## Physics Engine Configuration

Gazebo's default physics settings work well for most robots, but you can tune them in the world file (`.world` SDF format). Key parameters include:

- **Update rate**: How many physics steps per second (default: 1000 Hz)
- **Solver iterations**: How many times to refine collision resolution per step (default: 50)
- **Contact parameters**: Stiffness and damping for collisions

For most educational purposes, the defaults are fine. Advanced users can optimize these for specific scenarios (e.g., reducing update rate for faster-than-realtime simulation of simple robots).

:::tip Key Takeaways
- **Gravity** (9.81 m/s²) pulls all objects downward by default
- **Friction coefficients** (mu, mu2) control grip—use 0.5-1.5 for robot wheels
- **Mass** determines resistance to linear acceleration (specify in kg)
- **Inertia** determines resistance to rotational acceleration (calculate using formulas for simple shapes)
- **Collision geometry** should be simpler than visual geometry for performance
- **Restitution** controls bounciness (use 0.0-0.2 for robots, higher for balls)
- **Physics instability** usually comes from masses/inertias that are too small—increase them by 10x to stabilize
:::

---

[← Previous: Creating a Mobile Robot](./creating-mobile-robot.md) | [Next: Sensor Simulation →](./sensor-simulation.md)
