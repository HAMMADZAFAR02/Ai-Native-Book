---
title: "1. Setting Up Gazebo"
sidebar_position: 2
---

# Setting Up Gazebo

Before you can simulate robots, you need a simulation environment. **Gazebo** is the industry-standard robot simulator used by researchers, educators, and companies worldwide. It provides realistic physics simulation, sensor modeling, and seamless integration with ROS 2.

## What is Gazebo?

Gazebo is an open-source 3D robot simulator that creates virtual environments where robots can move, sense, and interact with objects. Think of it as a physics-accurate video game engine designed specifically for robotics. Unlike general-purpose game engines, Gazebo prioritizes physical accuracy over visual fidelity—it simulates friction, inertia, collisions, and sensor noise to match real-world behavior as closely as possible.

Gazebo handles the "physics loop"—continuously calculating how forces, velocities, and collisions affect every object in the simulation—while publishing sensor data to ROS 2 topics just like real hardware would. This means the same ROS 2 code that controls a simulated robot can control a physical robot with minimal changes.

:::info Did You Know?
Gazebo was originally developed in 2002 at the University of Southern California and has been used by NASA for Mars rover simulation, DARPA Robotics Challenge teams, and countless research labs worldwide. The simulator has evolved through multiple versions, with Gazebo Classic (versions 1-11) being the most mature and widely supported for ROS 2 Humble.
:::

## Installation on Ubuntu 22.04

Gazebo Classic 11 is the recommended version for ROS 2 Humble due to its stability and extensive community support. Installation is straightforward using the official ROS 2 packages.

Open a terminal and run the following commands:

```bash
# Update package lists
sudo apt update

# Install Gazebo Classic 11 with ROS 2 integration
sudo apt install ros-humble-gazebo-ros-pkgs ros-humble-gazebo-ros2-control

# Install Gazebo Classic 11 itself (if not already installed)
sudo apt install gazebo
```

Verify the installation by checking the Gazebo version:

```bash
gazebo --version
```

You should see output indicating Gazebo version 11.x.x. If you encounter errors, ensure your ROS 2 Humble installation is complete and your system is up to date.

**Troubleshooting: Graphics Driver Issues**
If Gazebo fails to launch with OpenGL errors, your graphics drivers may need updating. For NVIDIA GPUs, install proprietary drivers via "Software & Updates" → "Additional Drivers." For Intel/AMD integrated graphics, ensure `mesa-utils` is installed: `sudo apt install mesa-utils`. You can test OpenGL support with `glxinfo | grep "OpenGL version"`.

## Launching Your First Simulation

Let's launch Gazebo and see it in action. The simplest way to start Gazebo with ROS 2 integration is:

```bash
# Launch Gazebo with an empty world
ros2 launch gazebo_ros gazebo.launch.py
```

This command starts both the Gazebo server (which runs the physics simulation) and the Gazebo client (the 3D visualization window). After a few seconds, you should see the Gazebo interface with an empty gray ground plane and a blue sky.

**Troubleshooting: Slow Startup**
The first launch may take 30-60 seconds as Gazebo downloads and caches 3D models from the internet. Subsequent launches will be much faster. If startup hangs indefinitely, check your internet connection or disable model downloading by setting `GAZEBO_MODEL_PATH` to a local directory.

## Understanding the Interface

The Gazebo interface consists of several key areas:

**3D Viewport** (center): The main view where you see your simulated world. You can navigate this view using your mouse:
- **Left-click + drag**: Rotate the camera around a point
- **Middle-click + drag** (or Shift + left-click + drag): Pan the camera
- **Scroll wheel**: Zoom in and out
- **Right-click**: Context menu for objects

**World Panel** (left sidebar): Lists all objects (models) currently in the simulation. You can select, delete, or inspect objects from this panel.

**Insert Panel** (left sidebar, "Insert" tab): Provides a library of pre-built models you can add to your world—simple shapes, furniture, robots, and more.

**Timeline Controls** (bottom): Play, pause, and step through simulation time. The real-time factor (RTF) indicator shows how fast the simulation runs compared to real time. An RTF of 1.0 means simulation time matches real time; 0.5 means the simulation runs at half speed (often due to complex physics calculations).

**Top Toolbar**: Quick access to selection tools, translation/rotation/scaling tools, and view options.

Take a moment to practice navigating the 3D view. Click and drag to rotate, zoom in and out, and pan around the empty world. Getting comfortable with navigation now will make later exercises much smoother.

## Spawning Objects

Let's add your first object to the simulation. This simple exercise demonstrates how Gazebo handles physics.

1. **Open the Insert Panel**: Click the "Insert" tab in the left sidebar
2. **Select a Shape**: Scroll down and click on "Box" (a simple rectangular prism)
3. **Place the Object**: Move your mouse over the 3D viewport—you'll see a transparent preview of the box. Click anywhere on the ground plane to place it
4. **Watch Physics in Action**: The box should appear and immediately fall, landing on the ground plane with a slight bounce

The box falls because Gazebo simulates gravity by default (9.81 m/s² downward, matching Earth's gravity). The ground plane has collision geometry, so the box doesn't fall through it.

**Experiment**: Try adding multiple boxes at different heights. Add a sphere (from the Insert panel) and watch how it rolls. Add a cylinder and observe its behavior. Each object responds to gravity and collides realistically with other objects.

**Troubleshooting: Objects Fall Through Ground**
If objects fall through the ground plane endlessly, the physics engine may not be running. Check the bottom-left corner of Gazebo—you should see "real time factor" updating. If it shows 0.00 or doesn't change, try restarting Gazebo. This can happen if your system is under heavy load or if there are graphics driver issues.

## Interacting with Objects

You can manipulate objects in the simulation using the toolbar:

- **Translation Tool** (icon with arrows): Click an object, then drag the colored arrows to move it along specific axes
- **Rotation Tool** (icon with curved arrows): Rotate objects around their center
- **Scaling Tool** (icon with boxes): Resize objects (though this doesn't change their physics properties)

Try picking up a box with the translation tool and dropping it from a height. It will fall and bounce realistically. This is Gazebo's physics engine at work—the same engine that will simulate your robots.

## Next Steps

You now have Gazebo installed and understand the basic interface. You can launch simulations, navigate the 3D view, and spawn objects that respond to physics. In the next section, you'll learn how to describe custom robots using URDF and SDF formats—the foundation for creating your own simulated robots.

---

[← Previous: Introduction](./intro.md) | [Next: Robot Description Formats →](./robot-description-formats.md)
