---
title: "3. Creating a Mobile Robot"
sidebar_position: 4
---

# Creating Your First Mobile Robot

Now it's time to put your URDF knowledge into practice by building a complete robot from scratch. You'll create a **differential drive mobile robot**—a two-wheeled robot that steers by varying the speed of its left and right wheels, just like a tank or a Roomba vacuum cleaner.

## Project Overview

Your robot will have:
- A rectangular **chassis** (the main body)
- Two **powered wheels** (left and right) that can rotate continuously
- A **caster wheel** (a small unpowered wheel at the back for stability)
- A **camera sensor** mounted on the front

This design is simple but functional. Differential drive is one of the most common mobile robot configurations because it's mechanically simple, easy to control, and highly maneuverable.

:::info Did You Know?
Differential drive robots can rotate in place (zero turning radius) by spinning the wheels in opposite directions. This makes them ideal for indoor navigation in tight spaces. Famous differential drive robots include NASA's Mars rovers (Spirit, Opportunity, Curiosity), iRobot's Roomba, and countless warehouse robots. The control mathematics are straightforward: forward velocity is the average of both wheel speeds, and turning rate is proportional to the difference between wheel speeds.
:::

## Robot Design Specifications

Before writing URDF, let's define the dimensions and properties:

**Chassis**:
- Size: 0.6m (length) × 0.4m (width) × 0.2m (height)
- Mass: 5.0 kg
- Color: Blue

**Powered Wheels** (left and right):
- Radius: 0.1m (10cm)
- Width: 0.05m (5cm)
- Mass: 0.5 kg each
- Position: Centered vertically on chassis, 0.25m from center (left/right)
- Color: Black

**Caster Wheel**:
- Radius: 0.05m (5cm, smaller than powered wheels)
- Mass: 0.1 kg
- Position: Rear of chassis, centered
- Color: Gray

**Camera**:
- Size: 0.05m × 0.05m × 0.05m (small cube)
- Mass: 0.1 kg
- Position: Front of chassis, 0.15m above chassis top
- Field of view: 60 degrees

These dimensions create a stable, realistic robot. The caster wheel at the back provides a third point of contact, preventing the robot from tipping backward or forward.

## Complete Robot URDF

Here's the complete URDF file for your robot. Create a new file called `my_robot.urdf` and paste this content:

```xml
<?xml version="1.0"?>
<robot name="my_robot">

  <!-- Chassis Link -->
  <link name="chassis">
    <visual>
      <geometry>
        <box size="0.6 0.4 0.2"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 0.8 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.6 0.4 0.2"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <inertia ixx="0.1" ixy="0.0" ixz="0.0" iyy="0.17" iyz="0.0" izz="0.23"/>
    </inertial>
  </link>

  <!-- Left Wheel Link -->
  <link name="left_wheel">
    <visual>
      <geometry>
        <cylinder radius="0.1" length="0.05"/>
      </geometry>
      <material name="black">
        <color rgba="0 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.1" length="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.0025"/>
    </inertial>
  </link>

  <!-- Left Wheel Joint (continuous rotation) -->
  <joint name="left_wheel_joint" type="continuous">
    <parent link="chassis"/>
    <child link="left_wheel"/>
    <origin xyz="0 0.25 0" rpy="-1.5708 0 0"/>  <!-- Rotated 90° to align wheel -->
    <axis xyz="0 0 1"/>  <!-- Rotation axis in wheel's local frame -->
  </joint>

  <!-- Right Wheel Link -->
  <link name="right_wheel">
    <visual>
      <geometry>
        <cylinder radius="0.1" length="0.05"/>
      </geometry>
      <material name="black">
        <color rgba="0 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.1" length="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.0025"/>
    </inertial>
  </link>

  <!-- Right Wheel Joint -->
  <joint name="right_wheel_joint" type="continuous">
    <parent link="chassis"/>
    <child link="right_wheel"/>
    <origin xyz="0 -0.25 0" rpy="-1.5708 0 0"/>
    <axis xyz="0 0 1"/>
  </joint>

  <!-- Caster Wheel Link -->
  <link name="caster_wheel">
    <visual>
      <geometry>
        <sphere radius="0.05"/>
      </geometry>
      <material name="gray">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.1"/>
      <inertia ixx="0.0001" ixy="0.0" ixz="0.0" iyy="0.0001" iyz="0.0" izz="0.0001"/>
    </inertial>
  </link>

  <!-- Caster Wheel Joint (fixed, but sphere allows rolling in any direction) -->
  <joint name="caster_wheel_joint" type="fixed">
    <parent link="chassis"/>
    <child link="caster_wheel"/>
    <origin xyz="-0.25 0 -0.075" rpy="0 0 0"/>  <!-- Rear, centered, below chassis -->
  </joint>

  <!-- Camera Link -->
  <link name="camera">
    <visual>
      <geometry>
        <box size="0.05 0.05 0.05"/>
      </geometry>
      <material name="red">
        <color rgba="0.8 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.05 0.05 0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.1"/>
      <inertia ixx="0.0001" ixy="0.0" ixz="0.0" iyy="0.0001" iyz="0.0" izz="0.0001"/>
    </inertial>
  </link>

  <!-- Camera Joint -->
  <joint name="camera_joint" type="fixed">
    <parent link="chassis"/>
    <child link="camera"/>
    <origin xyz="0.3 0 0.25" rpy="0 0 0"/>  <!-- Front, centered, above chassis -->
  </joint>

</robot>
```

**Key Points in This URDF**:
- **Wheel rotation**: The `rpy="-1.5708 0 0"` rotates wheels 90° so they're oriented correctly (cylinders default to vertical)
- **Caster wheel**: Uses a sphere with a fixed joint—the sphere's shape allows it to roll in any direction
- **Camera position**: Mounted at the front (`xyz="0.3 0 0.25"`) for a forward-facing view
- **Continuous joints**: Left and right wheels use `type="continuous"` for unlimited rotation

**Troubleshooting: Robot Appears Distorted**
If your robot looks stretched or squashed in Gazebo, check the `<origin>` tags in your joints. The `xyz` values position the child link relative to the parent, and `rpy` (roll-pitch-yaw) rotates it. A common mistake is forgetting to rotate wheels 90° (they default to standing upright like pillars instead of lying flat like wheels).

## Spawning Your Robot in Gazebo

Save the URDF file as `my_robot.urdf` in your home directory (or any convenient location). Now spawn it in Gazebo:

```bash
# Launch Gazebo (if not already running)
ros2 launch gazebo_ros gazebo.launch.py

# In a new terminal, spawn the robot
ros2 run gazebo_ros spawn_entity.py -entity my_robot -file ~/my_robot.urdf
```

After a few seconds, your robot should appear in the Gazebo world! You'll see a blue chassis with black wheels, a gray caster wheel at the back, and a red camera cube at the front.

**Troubleshooting: Robot Falls Through Ground**
If your robot falls endlessly, the chassis might be positioned below the ground plane. The default spawn position is `z=0`, which places the chassis center at ground level. Since the chassis is 0.2m tall and the wheels extend below it, the robot should rest on its wheels naturally. If it still falls, try spawning with an explicit height: add `-z 0.5` to the spawn command to place it 0.5m above ground.

## Controlling the Robot

Your robot is now in Gazebo, but it won't move yet—you haven't added motor controllers. For now, you can test basic physics by pushing it with the translation tool (click the robot, then drag the arrows). Watch how it rolls and responds to gravity.

To make the robot drivable, you'll need to add Gazebo plugins for motor control (covered in later chapters). However, you can manually test wheel rotation using Gazebo's joint controller:

1. Right-click the robot in Gazebo
2. Select "View" → "Joints"
3. Find `left_wheel_joint` and `right_wheel_joint`
4. Adjust the "Force" slider and click "Apply Force" to spin the wheels

This manual control demonstrates that your joints are working correctly. In a real ROS 2 setup, you'd publish velocity commands to topics, and a controller plugin would apply forces to the joints automatically.

## Viewing the Camera (Placeholder)

Your robot has a camera link, but it's not publishing images yet—that requires a Gazebo sensor plugin (covered in Section 5: Sensor Simulation). For now, the camera is just a visual placeholder showing where the sensor will be mounted.

## Testing and Verification

Verify your robot is correctly built:

1. **Visual Check**: Does the robot look correct? Blue chassis, black wheels, gray caster, red camera?
2. **Stability**: Does the robot rest on three points (two powered wheels + caster) without tipping?
3. **Joint Movement**: Can you manually rotate the wheels using Gazebo's joint controls?
4. **Collision**: Drop a box on the robot (Insert → Box, place above robot). Does it collide realistically?

If all checks pass, congratulations! You've built your first simulated robot. This robot will be the foundation for all remaining exercises in this chapter.

**Troubleshooting: Robot Vibrates or Explodes**
If your robot shakes violently or flies apart, the physics engine is unstable. Common causes: (1) Inertia values too small—increase them by 10x; (2) Links overlapping—check that wheel positions don't intersect the chassis; (3) Mass too low—ensure all links have mass ≥ 0.1 kg. Gazebo's physics engine struggles with very light or very small inertia values.

:::tip Key Takeaways
- **Differential drive robots** use two powered wheels and a caster for stability
- **Wheel joints** use `type="continuous"` for unlimited rotation
- **Caster wheels** can be modeled as spheres with fixed joints (the sphere shape allows omnidirectional rolling)
- **Sensor links** (like cameras) start as visual placeholders; plugins add functionality later
- **Testing incrementally** (spawn, check visuals, test physics) catches errors early
- **URDF debugging** is easier when you verify each component (chassis, wheels, sensors) works before adding the next
:::

---

[← Previous: Robot Description Formats](./robot-description-formats.md) | [Next: Physics Simulation →](./physics-simulation.md)
