# Isaac Sim Setup Contract Templates

**Purpose**: Structural templates for Isaac Sim installation and basic scene operations

## installation.sh

**Purpose**: Install Isaac Sim 5.0.0 locally
**Prerequisites**: Ubuntu 22.04, NVIDIA GPU with drivers
**Expected Output**: Isaac Sim installed and launchable

```bash
#!/bin/bash
# Pseudocode template for Isaac Sim installation

# Step 1: Download Omniverse Launcher
# wget [OMNIVERSE_LAUNCHER_URL]
# chmod +x omniverse-launcher-linux.AppImage

# Step 2: Launch installer
# ./omniverse-launcher-linux.AppImage

# Step 3: Install Isaac Sim via GUI
# - Open Launcher
# - Navigate to Exchange
# - Install Isaac Sim 5.0.0

# Step 4: Verify installation
# ~/.local/share/ov/pkg/isaac-sim-5.0.0/isaac-sim.sh --help

echo "Isaac Sim installation complete"
```

**Success Criteria**: Isaac Sim launches without errors

---

## first-scene.py

**Purpose**: Load Franka Panda robot scene in Isaac Sim
**Prerequisites**: Isaac Sim 5.0.0 installed
**Expected Output**: Robot visible in viewport with physics enabled

```python
# Pseudocode template for loading first robot scene

# Import Isaac Sim modules
# from omni.isaac.kit import SimulationApp
# simulation_app = SimulationApp({"headless": False})

# Import scene and robot modules
# from omni.isaac.core import World
# from omni.isaac.franka import Franka

# Create world/scene
# world = World(stage_units_in_meters=1.0)

# Add Franka Panda robot
# franka = Franka(prim_path="/World/Franka", name="franka")
# world.scene.add(franka)

# Reset world to initialize physics
# world.reset()

# Run simulation loop
# for i in range(1000):
#     world.step(render=True)

# Cleanup
# simulation_app.close()

print("Scene loaded successfully")
```

**Success Criteria**: Robot appears in viewport, physics simulation runs

---

## verify-installation.py

**Purpose**: Verify Isaac Sim installation and GPU availability
**Prerequisites**: Isaac Sim installed
**Expected Output**: System information and GPU status

```python
# Pseudocode template for installation verification

# Check Isaac Sim version
# import omni.isaac.version
# print(f"Isaac Sim version: {omni.isaac.version.get_version()}")

# Check GPU availability
# import torch
# print(f"CUDA available: {torch.cuda.is_available()}")
# print(f"GPU count: {torch.cuda.device_count()}")
# print(f"GPU name: {torch.cuda.get_device_name(0)}")

# Check Omniverse Kit
# from omni.kit.app import get_app
# app = get_app()
# print(f"Kit version: {app.get_version()}")

# List available extensions
# import omni.kit.app
# extensions = omni.kit.app.get_app().get_extension_manager()
# print(f"Extensions loaded: {extensions.get_enabled_extension_count()}")

print("Verification complete")
```

**Success Criteria**: All checks pass, GPU detected
