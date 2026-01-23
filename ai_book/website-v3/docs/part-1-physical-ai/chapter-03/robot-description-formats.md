---
title: "2. Robot Description Formats"
sidebar_position: 3
---

# Understanding Robot Description Formats

You can spawn simple shapes in Gazebo, but real robots are complex assemblies of rigid bodies connected by joints, equipped with sensors and actuators. To simulate a robot, you need a way to describe its physical structure, appearance, and properties in a format that Gazebo can understand. This is where **robot description formats** come in.

## Why Robot Description Formats Matter

Imagine trying to describe a robot to someone over the phone. You'd need to specify:
- What parts it has (chassis, wheels, arms, sensors)
- How those parts connect (wheels attached to chassis via rotating joints)
- What each part looks like (shape, size, color)
- How each part behaves physically (mass, friction, collision boundaries)
- Where sensors are mounted and what they measure

Robot description formats provide a standardized, machine-readable way to capture all this information. The two most common formats in the ROS ecosystem are **URDF** (Unified Robot Description Format) and **SDF** (Simulation Description Format).

## URDF: The ROS Standard

**URDF** is an XML-based format originally developed for ROS 1 and widely adopted throughout the ROS ecosystem. It describes robots as a tree of **links** (rigid bodies) connected by **joints** (connections that allow motion).

### Links: The Building Blocks

A **link** represents a single rigid body—a part of the robot that doesn't deform. Examples include a robot's chassis, a wheel, a camera mount, or an arm segment. Each link can have three types of properties:

**Visual**: How the link appears in simulation (shape, size, color, texture). This is what you see in the 3D viewport.

**Collision**: The simplified geometry used for collision detection. Often simpler than visual geometry for performance—a complex mesh might use a box or cylinder for collision.

**Inertial**: Physical properties like mass and inertia tensor. These determine how the link responds to forces.

Here's a simple URDF link representing a robot chassis:

```xml
<link name="chassis">
  <!-- Visual appearance: a blue box -->
  <visual>
    <geometry>
      <box size="0.6 0.4 0.2"/>  <!-- 60cm x 40cm x 20cm -->
    </geometry>
    <material name="blue">
      <color rgba="0 0 0.8 1"/>  <!-- RGB + Alpha -->
    </material>
  </visual>

  <!-- Collision geometry: same as visual for simplicity -->
  <collision>
    <geometry>
      <box size="0.6 0.4 0.2"/>
    </geometry>
  </collision>

  <!-- Physical properties -->
  <inertial>
    <mass value="10.0"/>  <!-- 10 kg -->
    <inertia ixx="0.4" ixy="0.0" ixz="0.0"
             iyy="0.6" iyz="0.0" izz="0.8"/>
  </inertial>
</link>
```

This link defines a rectangular chassis that appears as a blue box, uses the same box for collision detection, and has a mass of 10 kg with appropriate inertia values.

**Troubleshooting: Missing Visual or Collision**
If you omit the `<visual>` element, the link will be invisible in Gazebo (but still physically present). If you omit `<collision>`, the link won't interact with other objects—things will pass through it. Always define both for functional robots.

### Joints: Connecting Links

A **joint** connects two links and defines how they can move relative to each other. Joints have types:

- **fixed**: No movement (e.g., a sensor rigidly mounted to a chassis)
- **revolute**: Rotation around an axis with limits (e.g., a robot arm joint)
- **continuous**: Unlimited rotation (e.g., a wheel)
- **prismatic**: Linear sliding motion (e.g., a telescoping arm)

Here's a continuous joint connecting a wheel to the chassis:

```xml
<joint name="left_wheel_joint" type="continuous">
  <parent link="chassis"/>
  <child link="left_wheel"/>
  <origin xyz="0 0.25 0" rpy="0 0 0"/>  <!-- Position: 25cm to the left -->
  <axis xyz="0 1 0"/>  <!-- Rotates around Y-axis -->
</joint>
```

This joint makes `left_wheel` a child of `chassis`, positioned 25cm to the left (positive Y direction), and allows continuous rotation around the Y-axis.

### Visual vs. Collision Geometry

Why separate visual and collision geometry? **Performance**. Collision detection is computationally expensive. A robot with a detailed 3D mesh (thousands of triangles) would slow simulation to a crawl if that mesh were used for collision detection. Instead, you use a detailed mesh for visuals and a simple approximation (box, cylinder, sphere) for collision.

For example, a robot arm might have a beautiful curved mesh for visuals but use a series of cylinders for collision detection. The simulation runs fast, and the approximation is usually close enough for realistic behavior.

### Inertial Properties

The `<inertial>` element defines how a link responds to forces. **Mass** is straightforward (in kilograms), but **inertia** is more subtle. The inertia tensor describes how difficult it is to rotate the link around different axes. A long thin rod is easy to spin around its length but hard to spin perpendicular to its length—that's captured by different inertia values.

For simple shapes, you can calculate inertia using standard formulas (box, cylinder, sphere). For complex shapes, CAD software can compute inertia automatically. Getting inertia wrong won't break your simulation, but it will make motion unrealistic—a robot might spin too easily or feel sluggish.

**Troubleshooting: Unstable Physics**
If your robot vibrates, explodes, or behaves erratically, check your inertial properties. Common issues: mass set to zero (causes division by zero), inertia values too small (causes instability), or inertia tensor not positive-definite (physically impossible). Use realistic values based on your robot's actual or estimated mass distribution.

## SDF: The Gazebo Native Format

**SDF** (Simulation Description Format) is Gazebo's native format. It's more expressive than URDF, supporting features like:
- Multiple robots in one file
- Closed kinematic loops (URDF only supports tree structures)
- More sensor types and plugin options
- World descriptions (terrain, lighting, physics settings)

SDF syntax is similar to URDF but with different element names and more flexibility. Here's the same chassis in SDF:

```xml
<link name="chassis">
  <pose>0 0 0.1 0 0 0</pose>  <!-- Position and orientation -->
  <visual name="visual">
    <geometry>
      <box><size>0.6 0.4 0.2</size></box>
    </geometry>
    <material>
      <ambient>0 0 0.8 1</ambient>
    </material>
  </visual>
  <collision name="collision">
    <geometry>
      <box><size>0.6 0.4 0.2</size></box>
    </geometry>
  </collision>
  <inertial>
    <mass>10.0</mass>
    <inertia>
      <ixx>0.4</ixx><iyy>0.6</iyy><izz>0.8</izz>
    </inertia>
  </inertial>
</link>
```

The structure is similar, but SDF uses `<pose>` instead of `<origin>`, and element nesting differs slightly.

## URDF vs. SDF: When to Use Each

**Use URDF when**:
- Building robots for ROS 2 (URDF is the ROS standard)
- You need compatibility with ROS tools like `robot_state_publisher` and `rviz2`
- Your robot has a simple tree structure (one parent per link)
- You're following ROS tutorials or using community packages

**Use SDF when**:
- Building complex simulation worlds with multiple robots
- You need closed kinematic loops (e.g., parallel linkages)
- You're using advanced Gazebo features not supported by URDF
- You're working primarily in Gazebo without ROS integration

For most ROS 2 robotics work, **URDF is the right choice**. Gazebo can load URDF files directly (it converts them to SDF internally), and URDF integrates seamlessly with the ROS 2 ecosystem. SDF is more powerful but less commonly used in ROS projects.

:::info Did You Know?
URDF was originally created in 2008 for the PR2 robot at Willow Garage. The format was intentionally kept simple—just XML with links and joints—to make it easy for roboticists to hand-write robot descriptions. Today, most complex robots are designed in CAD software that exports URDF automatically, but the simplicity of the format still makes it easy to understand and debug.
:::

## Reading and Modifying URDF Files

The best way to learn URDF is to read existing examples. ROS 2 packages often include URDF files in a `urdf/` directory. You can inspect them with any text editor.

When modifying URDF:
1. **Start simple**: Change dimensions or colors first to see immediate visual feedback
2. **Validate syntax**: Use `check_urdf <file.urdf>` to catch XML errors
3. **Test incrementally**: Load in Gazebo after each change to catch issues early
4. **Check the console**: Gazebo prints warnings for missing elements or invalid values

In the next section, you'll create a complete robot from scratch, applying everything you've learned about links, joints, and robot descriptions.

:::tip Key Takeaways
- **URDF** describes robots as trees of links (rigid bodies) connected by joints
- Each link has **visual** (appearance), **collision** (physics boundaries), and **inertial** (mass/inertia) properties
- Joints define how links move relative to each other (fixed, revolute, continuous, prismatic)
- **SDF** is Gazebo's native format with more features but less ROS integration
- For ROS 2 projects, use **URDF** for robot descriptions and **SDF** for complex world files
- Separate visual and collision geometry for performance—detailed meshes for looks, simple shapes for physics
:::

---

[← Previous: Setting Up Gazebo](./gazebo-setup.md) | [Next: Creating a Mobile Robot →](./creating-mobile-robot.md)
