# Quickstart Guide: Chapter 4 Setup Path

**Date**: 2026-01-15
**Purpose**: Planning artifact to guide how setup instructions are integrated into chapter files (intro.md, isaac-sim-setup.md)

## Overview

This document outlines the rapid setup path for learners to get started with NVIDIA Isaac platform. Content from this guide should be integrated into the actual chapter markdown files, particularly `isaac-sim-setup.md`.

---

## 1. Prerequisites Check

**Target File**: `isaac-sim-setup.md` (beginning section)

### System Requirements Verification

**Ubuntu 22.04 Verification**:
```bash
lsb_release -a
# Expected output: Ubuntu 22.04.x LTS
```

**ROS 2 Humble Installation Check**:
```bash
ros2 --version
# Expected output: ros2 doctor 0.10.x (or similar Humble version)
```

**GPU Availability Check**:
```bash
nvidia-smi
# Should show RTX GPU (4080+, 5080, or better)
# Check driver version (550+ recommended)
```

**Disk Space Check**:
```bash
df -h ~
# Need at least 50GB free space for Isaac Sim installation
```

**Decision Point**: If no local GPU → Direct to Omniverse Cloud setup path

---

## 2. Isaac Sim Installation

**Target File**: `isaac-sim-setup.md` (main installation section)

### Path A: Local Installation (NVIDIA RTX GPU)

**Step 1: Download Isaac Sim 5.0.0**
- Visit NVIDIA Omniverse website
- Download Isaac Sim 5.0.0 for Linux
- File size: ~20GB

**Step 2: Install Omniverse Launcher**
```bash
# Download Omniverse Launcher
wget https://install.launcher.omniverse.nvidia.com/installers/omniverse-launcher-linux.AppImage

# Make executable
chmod +x omniverse-launcher-linux.AppImage

# Run launcher
./omniverse-launcher-linux.AppImage
```

**Step 3: Install Isaac Sim via Launcher**
- Open Omniverse Launcher
- Navigate to "Exchange" tab
- Search for "Isaac Sim"
- Click "Install" for version 5.0.0
- Wait for installation (15-30 minutes)

**Step 4: Verification**
```bash
# Launch Isaac Sim
~/.local/share/ov/pkg/isaac-sim-5.0.0/isaac-sim.sh

# Expected: Isaac Sim window opens with welcome screen
```

**Troubleshooting**:
- **GPU driver issues**: Update to driver 550+
- **Launch failure**: Check `~/.nvidia-omniverse/logs/` for errors
- **Missing dependencies**: Install `libvulkan1`, `libgl1`

### Path B: Omniverse Cloud Setup (Alternative)

**Step 1: Create NVIDIA Account**
- Visit https://www.nvidia.com/en-us/omniverse/cloud/
- Sign up for Omniverse Cloud account
- Select appropriate tier (free tier available for learning)

**Step 2: Launch Cloud Instance**
- Log in to Omniverse Cloud portal
- Select "Isaac Sim" application
- Choose instance type (GPU-enabled)
- Launch remote desktop session

**Step 3: Access Isaac Sim**
- Connect via browser-based remote desktop
- Isaac Sim pre-installed and ready to use
- No local GPU required

**Limitations**:
- Internet connection required
- Potential latency for remote desktop
- Session time limits (depends on tier)

**Verification**:
- Isaac Sim interface visible in browser
- Can navigate 3D viewport
- Can load example scenes

---

## 3. Isaac Lab Setup

**Target File**: `isaac-lab-intro.md` (installation section)

**Step 1: Clone Repository**
```bash
cd ~/
git clone https://github.com/isaac-sim/isaaclab.git
cd isaaclab
```

**Step 2: Run Installation Script**
```bash
# Install Isaac Lab and dependencies
./isaaclab.sh --install

# This will:
# - Set up Python virtual environment
# - Install required packages
# - Configure Isaac Sim integration
# - Download example assets
```

**Step 3: Install rl_games**
```bash
# Install rl_games library (Python 3.11 fork)
./isaaclab.sh -i rl_games

# Or manually:
pip install git+https://github.com/isaac-sim/rl_games.git@python3.11
```

**Step 4: Verification**
```bash
# Run test environment
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/train.py --task Isaac-Cartpole-v0 --headless --num_envs 64

# Expected output:
# - Training starts
# - Reward metrics displayed
# - No errors
```

**Troubleshooting**:
- **Python version mismatch**: Ensure Python 3.10 or 3.11
- **Isaac Sim not found**: Set `ISAACSIM_PATH` environment variable
- **GPU memory error**: Reduce `--num_envs` parameter

---

## 4. First Training Run

**Target File**: `rl-training.md` (quick start section)

**Step 1: Load Franka Panda Reaching Example**
```bash
cd ~/isaaclab

# Launch training with visualization
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/train.py \
  --task Isaac-Reach-Franka-v0 \
  --num_envs 128
```

**Step 2: Monitor Training (5-10 minute quick test)**
- Watch terminal output for reward metrics
- Observe success rate increasing
- Training window shows multiple parallel environments

**Expected Progress**:
- Initial success rate: ~0-10%
- After 5 minutes: ~40-60%
- After 10 minutes: ~70-80%

**Step 3: Verify Policy Checkpoint Creation**
```bash
# Check for saved checkpoints
ls -lh logs/rl_games/isaac_reach_franka/

# Expected files:
# - checkpoint_*.pth (policy weights)
# - config.yaml (training configuration)
# - progress.csv (training metrics)
```

**Step 4: Test Trained Policy**
```bash
# Load and test the trained policy
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/play.py \
  --task Isaac-Reach-Franka-v0 \
  --num_envs 32 \
  --checkpoint logs/rl_games/isaac_reach_franka/checkpoint_latest.pth
```

**Expected Behavior**:
- Robot arm reaches target positions consistently
- Success rate >80%
- Smooth, efficient movements

---

## 5. Troubleshooting Quick Reference

**Target File**: `isaac-sim-setup.md` (troubleshooting section)

### Common GPU Driver Issues

**Problem**: `nvidia-smi` not found or fails
**Solution**:
```bash
# Install NVIDIA drivers
sudo ubuntu-drivers autoinstall
sudo reboot
```

**Problem**: Driver version too old
**Solution**:
```bash
# Update to latest driver
sudo add-apt-repository ppa:graphics-drivers/ppa
sudo apt update
sudo apt install nvidia-driver-550
sudo reboot
```

### Isaac Sim Launch Failures

**Problem**: "Vulkan not supported" error
**Solution**:
```bash
sudo apt install libvulkan1 vulkan-utils
```

**Problem**: "Cannot find Isaac Sim installation"
**Solution**:
```bash
# Set environment variable
export ISAACSIM_PATH=~/.local/share/ov/pkg/isaac-sim-5.0.0
echo 'export ISAACSIM_PATH=~/.local/share/ov/pkg/isaac-sim-5.0.0' >> ~/.bashrc
```

### ROS 2 Bridge Connection Problems

**Problem**: ROS 2 topics not visible
**Solution**:
```bash
# Source ROS 2 environment
source /opt/ros/humble/setup.bash

# Verify ROS 2 is active
ros2 topic list

# Restart Isaac Sim with ROS 2 bridge enabled
```

**Problem**: Topic data not publishing
**Solution**:
- Check ROS_DOMAIN_ID matches between Isaac Sim and ROS 2
- Verify network firewall allows ROS 2 DDS communication
- Check Isaac Sim ROS 2 bridge is enabled in scene

### Training Issues

**Problem**: GPU out of memory
**Solution**:
```bash
# Reduce number of parallel environments
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/train.py \
  --task Isaac-Reach-Franka-v0 \
  --num_envs 32  # Reduced from 128
```

**Problem**: Training not converging
**Solution**:
- Check reward function is providing meaningful signal
- Verify environment resets properly
- Increase training iterations
- Adjust learning rate in config

---

## Integration Notes

**For Content Writers**:
1. Break this quickstart into appropriate sections within chapter files
2. Add screenshots at key verification points (not included per clarifications)
3. Expand troubleshooting with specific error messages
4. Include estimated time for each major step
5. Add "checkpoint" boxes after each major section
6. Link to official NVIDIA documentation for detailed reference

**Estimated Time Breakdown**:
- Prerequisites check: 5 minutes
- Isaac Sim installation (local): 30-45 minutes
- Isaac Sim installation (cloud): 10-15 minutes
- Isaac Lab setup: 15-20 minutes
- First training run: 10-15 minutes
- **Total**: 70-95 minutes (within 120-180 minute hands-on constraint)

**Success Criteria**:
- Learner can install Isaac Sim successfully (SC-002: 80% target)
- Learner can navigate interface within 15 minutes (SC-003)
- Learner can set up Isaac Lab and run training (SC-005: 75% target)
- Learner can integrate with ROS 2 (SC-009: 70% target)
