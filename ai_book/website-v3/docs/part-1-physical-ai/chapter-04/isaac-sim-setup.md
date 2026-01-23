---
sidebar_position: 3
---

# Setting Up Isaac Sim Environment

Now that you understand the Isaac ecosystem, it's time to get hands-on! In this section, you'll install Isaac Sim, launch it for the first time, and learn to navigate the interface. We'll cover both local installation (if you have an NVIDIA RTX GPU) and cloud setup (if you don't).

## Prerequisites Check

Before installing Isaac Sim, verify your system meets the requirements:

### System Requirements Verification

**Check Ubuntu Version**:
```bash
lsb_release -a
# Expected: Ubuntu 22.04.x LTS
```

**Check ROS 2 Humble Installation**:
```bash
ros2 --version
# Expected: ros2 doctor 0.10.x (or similar Humble version)
```

**Check GPU Availability** (for local installation):
```bash
nvidia-smi
# Should show RTX GPU (4080+, 5080, or better)
# Check driver version (550+ recommended)
```

**Check Disk Space**:
```bash
df -h ~
# Need at least 50GB free space for Isaac Sim installation
```

:::tip Choose Your Path
Based on your GPU check results:
- **Have RTX 4080+ GPU?** → Follow **Path A: Local Installation**
- **No local GPU?** → Follow **Path B: Omniverse Cloud Setup**

Both paths work equally well for this chapter's exercises!
:::

---

## Path A: Local Installation (NVIDIA RTX GPU)

This section covers installing Isaac Sim 5.0.0 locally on Ubuntu 22.04 with an NVIDIA RTX GPU.

### Step 1: Download Omniverse Launcher

The Omniverse Launcher is NVIDIA's application manager for all Omniverse tools, including Isaac Sim.

```bash
# Download Omniverse Launcher
cd ~/Downloads
wget https://install.launcher.omniverse.nvidia.com/installers/omniverse-launcher-linux.AppImage

# Make executable
chmod +x omniverse-launcher-linux.AppImage

# Launch the installer
./omniverse-launcher-linux.AppImage
```

**What Happens**: The Omniverse Launcher window opens. You'll be prompted to sign in with your NVIDIA account (create one if you don't have it).

### Step 2: Install Isaac Sim via Launcher

Once the Launcher is open:

1. **Navigate to Exchange Tab**: Click "Exchange" in the left sidebar
2. **Search for Isaac Sim**: Type "Isaac Sim" in the search bar
3. **Select Version 5.0.0**: Find "Isaac Sim 5.0.0" in the results
4. **Click Install**: The download begins (approximately 20GB)
5. **Wait for Installation**: This takes 15-30 minutes depending on your internet speed

**Installation Location**: Isaac Sim installs to `~/.local/share/ov/pkg/isaac-sim-5.0.0/`

:::note Version Lock
This chapter uses **Isaac Sim 5.0.0** specifically. Newer versions should work similarly, but specific UI elements or API calls may differ. For consistency with this chapter, install version 5.0.0.
:::

### Step 3: Launch Isaac Sim

After installation completes:

**Option 1: Launch from Omniverse Launcher**
- Click "Library" tab in Launcher
- Find "Isaac Sim 5.0.0"
- Click "Launch"

**Option 2: Launch from Terminal**
```bash
~/.local/share/ov/pkg/isaac-sim-5.0.0/isaac-sim.sh
```

**First Launch**: The first time you launch Isaac Sim, it may take 2-3 minutes to initialize. Subsequent launches are faster (30-60 seconds).

### Step 4: Verify Installation

When Isaac Sim launches successfully, you should see:

1. **Welcome Screen**: A dialog with "Getting Started" options
2. **3D Viewport**: Large central area showing an empty scene
3. **Stage Hierarchy**: Left panel showing scene structure
4. **Property Panel**: Right panel for object properties
5. **Content Browser**: Bottom panel for assets

**Quick Verification Test**:
1. Click "File" → "Open"
2. Navigate to `omniverse://localhost/NVIDIA/Assets/Isaac/4.0/Isaac/Samples/`
3. Open `simple_room.usd`
4. You should see a room with furniture load in the viewport

✅ **Success!** If you see the room, Isaac Sim is installed correctly.

### Troubleshooting Local Installation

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

**Problem**: "Vulkan not supported" error

**Solution**:
```bash
sudo apt install libvulkan1 vulkan-utils
```

**Problem**: Isaac Sim crashes on launch

**Solution**:
1. Check `~/.nvidia-omniverse/logs/` for error messages
2. Ensure GPU has at least 8GB VRAM
3. Close other GPU-intensive applications
4. Try launching with `--no-window` flag for headless mode

---

## Path B: Omniverse Cloud Setup (No Local GPU Required)

If you don't have a local NVIDIA RTX GPU, NVIDIA Omniverse Cloud provides browser-based access to Isaac Sim.

### Step 1: Create NVIDIA Account

1. Visit https://www.nvidia.com/en-us/omniverse/cloud/
2. Click "Sign Up" or "Get Started"
3. Create an NVIDIA account (or sign in if you have one)
4. Complete email verification

### Step 2: Select Isaac Sim Application

1. Log in to Omniverse Cloud portal
2. Navigate to "Applications" section
3. Find "Isaac Sim" in the application list
4. Click "Launch"

### Step 3: Choose Instance Type

Select a GPU-enabled instance:

- **Free Tier**: Basic GPU, suitable for learning (limited hours/month)
- **Standard Tier**: Better GPU, more hours
- **Professional Tier**: High-end GPU, unlimited hours

For this chapter's exercises, the **Free Tier** is sufficient.

### Step 4: Launch Remote Desktop

1. Click "Start Instance"
2. Wait 2-3 minutes for instance to provision
3. Click "Connect" when ready
4. Browser-based remote desktop opens
5. Isaac Sim is pre-installed and ready to use

### Step 5: Verify Cloud Setup

In the remote desktop:

1. Double-click "Isaac Sim" icon on desktop
2. Isaac Sim launches (may take 1-2 minutes first time)
3. Welcome screen appears
4. Load `simple_room.usd` sample (same as local verification)

✅ **Success!** If you see the room, your cloud setup is working.

### Cloud Setup Notes

**Advantages**:
- No local GPU required
- Pre-configured environment
- Access from any device
- Automatic updates

**Limitations**:
- Requires stable internet (10+ Mbps recommended)
- Potential latency (50-200ms typical)
- Session time limits (varies by tier)
- Monthly usage quotas

:::tip Saving Your Work
Cloud instances are temporary. Always save your work to Omniverse Nucleus (cloud storage) or download files locally before ending your session.
:::

---

## Navigating the Isaac Sim Interface

Now that Isaac Sim is running, let's explore the interface. Understanding these panels is essential for efficient workflow.

### Main Interface Components

```
┌─────────────────────────────────────────────────────────────┐
│  Menu Bar: File, Edit, Create, Window, Isaac Sim, Help     │
├──────────┬──────────────────────────────────┬───────────────┤
│          │                                  │               │
│  Stage   │        3D Viewport               │   Property    │
│ Hierarchy│      (Main Scene View)           │    Panel      │
│          │                                  │               │
│  (Scene  │  - Camera controls               │  (Selected    │
│   Tree)  │  - Gizmos for transform          │   Object      │
│          │  - Play/Pause/Stop controls      │   Settings)   │
│          │                                  │               │
├──────────┴──────────────────────────────────┴───────────────┤
│              Content Browser (Assets)                        │
│  - Local files, Omniverse assets, Isaac samples             │
└─────────────────────────────────────────────────────────────┘
```

### 1. 3D Viewport (Center)

The main area where you visualize and interact with your robot simulation.

**Camera Controls**:
- **Orbit**: Hold Alt + Left Mouse Button + Drag
- **Pan**: Hold Alt + Middle Mouse Button + Drag
- **Zoom**: Scroll wheel or Alt + Right Mouse Button + Drag
- **Focus**: Select object, press F key

**Viewport Toolbar**:
- **Play** (▶): Start physics simulation
- **Pause** (⏸): Pause simulation
- **Stop** (⏹): Stop and reset simulation
- **Step** (⏭): Advance one physics frame

**View Options**:
- **Wireframe**: Toggle with W key
- **Grid**: Toggle with G key
- **Lighting**: Toggle with L key

### 2. Stage Hierarchy (Left Panel)

Shows the tree structure of all objects in your scene.

**Key Concepts**:
- **Prims**: Primitives (objects) in the scene
- **Hierarchy**: Parent-child relationships
- **Visibility**: Eye icon to show/hide objects
- **Selection**: Click to select, Ctrl+Click for multiple

**Common Operations**:
- **Create Prim**: Right-click → Create
- **Delete Prim**: Select → Delete key
- **Rename**: Double-click name
- **Duplicate**: Ctrl+D

### 3. Property Panel (Right Panel)

Displays properties of the currently selected object.

**Tabs**:
- **Property**: Transform, physics, rendering settings
- **Raw USD Properties**: Low-level USD attributes
- **Layer**: USD layer stack information

**Common Properties**:
- **Transform**: Position, rotation, scale
- **Physics**: Mass, collision shape, rigid body
- **Visual**: Material, color, visibility

### 4. Content Browser (Bottom Panel)

Browse and load assets into your scene.

**Locations**:
- **Local**: Files on your computer
- **Omniverse**: Cloud-hosted assets
- **Isaac Samples**: Pre-built Isaac Sim examples

**Usage**:
- **Drag and Drop**: Drag assets into viewport
- **Double-Click**: Open USD files
- **Search**: Filter assets by name

### 5. Menu Bar (Top)

**File Menu**:
- **New**: Create new scene
- **Open**: Load existing USD file
- **Save**: Save current scene
- **Import**: Import URDF, FBX, OBJ files

**Isaac Sim Menu**:
- **Robots**: Pre-built robot models
- **Environments**: Sample environments
- **Sensors**: Add cameras, lidars, IMUs
- **Utils**: Utilities and tools

:::note Did You Know?
Isaac Sim's interface is built on Omniverse Kit, the same foundation used by professional 3D tools like Blender and Maya integrations. This means you can collaborate with designers using their preferred tools while you work in Isaac Sim!
:::

---

## Loading Your First Robot Scene

Let's load a pre-built robot scene to see Isaac Sim in action.

### Load Franka Panda Robot

1. **Open Content Browser**: Click "Content" tab at bottom
2. **Navigate to Isaac Samples**:
   - Click "Omniverse" in Content Browser
   - Navigate to `NVIDIA/Assets/Isaac/4.0/Isaac/Robots/Franka/`
3. **Load Franka**: Double-click `franka.usd`
4. **View Robot**: The Franka Emika Panda robot appears in viewport

### Interact with the Robot

**Move Joints Manually**:
1. Select robot in Stage Hierarchy
2. Expand to see individual joints (e.g., `panda_joint1`)
3. Select a joint
4. In Property Panel, find "Drive" → "Target Position"
5. Change value (e.g., 0.5 radians)
6. Click Play (▶) to see joint move

**Run Physics Simulation**:
1. Click Play (▶) in viewport toolbar
2. Robot responds to gravity and physics
3. Click Stop (⏹) to reset

### Load a Complete Scene

For a more interesting example:

1. **File** → **Open**
2. Navigate to `omniverse://localhost/NVIDIA/Assets/Isaac/4.0/Isaac/Samples/RoboFactory/`
3. Open `full_warehouse.usd`
4. Click Play to see multiple robots operating in a warehouse

**What You See**: Mobile robots navigating, robot arms manipulating objects, all simulated with realistic physics and lighting.

---

## Importing URDF Files from Chapter 3

You can import robot models you created in previous chapters (URDF format) into Isaac Sim.

### URDF Import Process

1. **Isaac Sim Menu** → **Isaac Utils** → **URDF Importer**
2. **Select URDF File**: Browse to your robot's URDF file
3. **Configure Import Settings**:
   - **Import Path**: Where to place robot in scene (e.g., `/World/MyRobot`)
   - **Fix Base Link**: Check if robot should be fixed to ground
   - **Joint Drive Type**: Position or velocity control
   - **Self Collision**: Enable collision between robot links
4. **Click Import**: Robot converts to USD format and appears in scene

### USD Format Conversion

Isaac Sim uses **USD (Universal Scene Description)** format instead of URDF. The importer automatically converts:

- **URDF Links** → USD Prims with collision and visual geometry
- **URDF Joints** → USD Articulation joints with drives
- **URDF Materials** → USD materials and textures
- **URDF Sensors** → Isaac Sim sensor components

**Key Differences**:
- USD is more powerful and flexible than URDF
- USD supports advanced rendering (RTX, materials)
- USD enables better performance for large scenes
- USD files can be edited in other Omniverse tools

### Adjustments After Import

Some URDF features may need manual adjustment:

- **Gazebo Plugins**: Not supported, replace with Isaac Sim equivalents
- **Custom Sensors**: May need reconfiguration
- **Joint Limits**: Verify they imported correctly
- **Collision Meshes**: Check for accuracy

---

## Troubleshooting Common Issues

### GPU Driver Issues

**Symptom**: Isaac Sim won't launch or crashes immediately

**Check**:
```bash
nvidia-smi
# Should show driver version 550+
```

**Fix**:
```bash
sudo apt install nvidia-driver-550
sudo reboot
```

### Isaac Sim Launch Failures

**Symptom**: Launcher shows "Failed to start"

**Check Logs**:
```bash
cat ~/.nvidia-omniverse/logs/Kit/Isaac-Sim/*/kit.log
# Look for error messages
```

**Common Fixes**:
- Ensure no other Omniverse apps are running
- Check disk space (need 50GB+)
- Verify GPU has 8GB+ VRAM
- Try launching from terminal for more error details

### ROS 2 Bridge Connection Problems

**Symptom**: ROS 2 topics not visible from Isaac Sim

**Fix**:
```bash
# Source ROS 2 environment before launching Isaac Sim
source /opt/ros/humble/setup.bash
~/.local/share/ov/pkg/isaac-sim-5.0.0/isaac-sim.sh

# Verify ROS 2 is active
ros2 topic list
```

**Check Domain ID**:
```bash
# Ensure ROS_DOMAIN_ID matches
echo $ROS_DOMAIN_ID
# Should be same in Isaac Sim and your ROS 2 terminal
```

### Performance Issues

**Symptom**: Low frame rate, stuttering

**Optimizations**:
1. **Reduce Rendering Quality**: Edit → Preferences → Rendering → Set to "Medium"
2. **Disable RTX**: Viewport → Rendering Mode → "Fast" instead of "RTX - Interactive (Path Tracing)"
3. **Reduce Environment Complexity**: Use simpler scenes for testing
4. **Close Other Applications**: Free up GPU memory

### Asset Loading Errors

**Symptom**: "Failed to load asset" or missing textures

**Fix**:
1. Check internet connection (for Omniverse assets)
2. Verify asset path is correct
3. Try reloading: File → Reload
4. Clear cache: Edit → Preferences → Cache → Clear All

---

## Key Takeaways

:::tip Key Takeaways

- **Two Installation Paths**: Local (RTX 4080+ GPU) or Omniverse Cloud (no GPU required)
- **Isaac Sim 5.0.0**: This chapter uses version 5.0.0 for consistency
- **Interface Components**: 3D Viewport (center), Stage Hierarchy (left), Property Panel (right), Content Browser (bottom)
- **Camera Controls**: Alt + Mouse buttons for orbit, pan, zoom
- **Play/Pause/Stop**: Control physics simulation from viewport toolbar
- **URDF Import**: Convert robots from Chapter 3 to USD format for Isaac Sim
- **USD Format**: More powerful than URDF, supports advanced rendering and performance
- **Troubleshooting**: Check GPU drivers (550+), logs in `~/.nvidia-omniverse/logs/`, and ROS 2 environment sourcing

:::

## What's Next?

Now that you have Isaac Sim installed and understand the interface, you're ready to explore advanced features like RTX rendering, domain randomization, and synthetic data generation. These capabilities are what make Isaac Sim truly powerful for AI-powered robotics.

:::info Ready for Advanced Features?
Continue to the next section to discover how to use RTX rendering, configure domain randomization, and generate synthetic training data!
:::
