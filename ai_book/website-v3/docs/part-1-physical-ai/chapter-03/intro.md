---
title: "Introduction"
sidebar_position: 1
---

# Chapter 3: Robot Simulation with Gazebo

In Chapter 2, you learned the fundamentals of ROS 2—how nodes communicate through topics, services, and actions, and how to organize robot software into packages and workspaces. You now understand the conceptual framework that powers modern robotics. But there's a critical gap between understanding these concepts and applying them to real robots: **testing your code safely and efficiently**.

Imagine you're developing navigation software for a mobile robot. Every time you want to test a change, you need to:
- Deploy code to physical hardware
- Clear a physical space for the robot to move
- Stand ready to catch the robot if something goes wrong
- Wait for the robot to charge if the battery dies
- Replace parts if a bug causes a collision

This cycle is slow, expensive, and sometimes dangerous. A single bug could send a $10,000 robot crashing into a wall. This is where **robot simulation** becomes essential.

## Why Simulation Matters

Robot simulation lets you create virtual robots in virtual environments where you can test, debug, and refine your algorithms before touching physical hardware. The benefits are substantial:

**Safety**: Test aggressive maneuvers, edge cases, and failure scenarios without risking damage to expensive hardware or injury to people nearby.

**Speed**: Iterate rapidly without deployment delays. Change code, restart the simulation, and see results in seconds rather than minutes or hours.

**Cost**: Develop and test algorithms before purchasing hardware. A simulation environment costs nothing beyond your computer, while physical robots can cost thousands to millions of dollars.

**Reproducibility**: Run the exact same scenario repeatedly to debug intermittent issues. Physical environments have variability—lighting changes, floor friction varies, sensors drift—but simulations are perfectly reproducible.

**Scale**: Test multi-robot systems or scenarios that would be impractical in the real world, like navigating a warehouse with 50 robots or exploring a Mars-like terrain.

## What You'll Learn

This chapter introduces **Gazebo**, the most widely used robot simulator in the ROS ecosystem. You'll learn how to:

- Install and configure Gazebo Classic 11 with ROS 2 Humble
- Describe robots using URDF (Unified Robot Description Format) and SDF (Simulation Description Format)
- Create a complete differential drive mobile robot from scratch with sensors
- Understand physics simulation including gravity, friction, mass, and collisions
- Simulate common sensors like cameras, lidar, and IMUs
- Visualize sensor data and control your simulated robot via ROS 2
- Explore Unity as an optional advanced visualization tool

By the end of this chapter, you'll have a working simulated robot that you can control with ROS 2 commands—a foundation for all the advanced robotics topics in later chapters.

## Prerequisites

Before starting this chapter, ensure you have:

- ✅ Completed Chapters 1 and 2 (understanding of ROS 2 fundamentals)
- ✅ Ubuntu 22.04 or compatible Linux distribution
- ✅ ROS 2 Humble installed and configured
- ✅ Basic command-line proficiency
- ✅ A computer with GPU support (integrated graphics acceptable for basic simulations)

If you're missing any prerequisites, review the earlier chapters or the ROS 2 installation guide before proceeding.

---

[Next: Setting Up Gazebo →](./gazebo-setup.md)
