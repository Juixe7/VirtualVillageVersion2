# Three.js Village Landscape 🏞️

A comprehensive 3D infinite village landscape built with Three.js featuring advanced computer graphics techniques including procedural terrain generation, realistic lighting, and interactive environment.

![Village Landscape](https://img.shields.io/badge/Three.js-3D%20Graphics-orange) ![WebGL](https://img.shields.io/badge/WebGL-Interactive-green) ![Procedural Generation](https://img.shields.io/badge/Procedural-Generation-blue)

## 🌟 Features

- **Infinite Terrain Generation** with chunk-based loading
- **Procedural Village** with different house types and structures
- **Dynamic Environment** with day-night cycle and weather effects
- **Interactive Characters** and animals with behaviors
- **Realistic Lighting** with shadows and ambient occlusion
- **Optimized Performance** with level-of-detail rendering

## 🏗️ Project Structure
.
├── js/               # Main JavaScript source code
│   ├── core/         # Core application logic (scene, terrain, assets)
│   ├── entities/     # All in-game objects (characters, buildings)
│   ├── utils/        # Helper functions (math, noise)
│   └── main.js       # Entry point that initializes the application
├── libs/             # Third-party libraries like GLTFLoader
├── index.html        # Main HTML file
└── package.json      # Project dependencies and scripts

## 🎮 Controls

- **Mouse**: Look around
- **WASD**: Move around the world
- **Mouse Wheel**: Zoom in/out

## 🖥️ Computer Graphics Techniques Used

### 1. **Procedural Terrain Generation**
   - **Perlin Noise** for natural height variations
   - **Chunk-based LOD** for infinite world rendering
   - **Vertex Shading** for terrain color variation
   - **Geometry Instancing** for optimized rendering

### 2. **Advanced Lighting System**
   - **Directional Lighting** (Sun simulation)
   - **Ambient Lighting** for global illumination
   - **Hemisphere Lighting** for sky/ground color bleeding
   - **Shadow Mapping** with PCF soft shadows
   - **Emissive Materials** for glowing effects

### 3. **3D Modeling & Rendering**
   - **Mesh Construction** programmatically generated buildings
   - **Hierarchical Transformations** for complex objects
   - **Material Systems** with Lambert and Basic materials
   - **Backface Culling** and depth testing optimization

### 4. **Animation Systems**
   - **RequestAnimationFrame** for smooth 60fps rendering
   - **Delta Time Calculation** for frame-rate independent movement
   - **Procedural Animation** for character and animal movements
   - **Transform Hierarchy** for complex object animations

### 5. **Scene Management**
   - **Object Culling** for performance optimization
   - **Frustum Culling** to avoid rendering off-screen objects
   - **Level of Detail (LOD)** for distant objects
   - **Memory Management** with proper disposal

### 6. **Camera Systems**
   - **Orbit Controls** for intuitive camera movement
   - **Perspective Projection** for 3D depth perception
   - **Camera Frustum** management for optimal rendering

### 7. **Resource Management**
   - **Async Asset Loading** for textures and models
   - **Memory Pooling** for frequently used objects
   - **Garbage Collection** prevention through object reuse

### ADDITIONAL FEATURES IN VERSION 2 - 
# 🌳 Virtual Village Environment (Phullera Village)

[cite_start]This project is an interactive 3D virtual world, "Phullera Village," built from the ground up using **Three.js** for a Computer Graphics assignment[cite: 1, 5].

[cite_start]The environment is an expansive landscape modeled after an Indian village[cite: 5], featuring a dynamic sky, diverse structures, and interactive characters. Users can explore the world in a "Free Camera" mode or take control of one of 8 available players to walk around, jump, and interact with the world and other characters using an emote system.
 
## ✨ Key Features

* **Dual Camera System:** Seamlessly toggle between a `Free Camera` for high-level exploration and a `Player Control` mode to experience the village from a character's perspective.
* **Interactive Player Selection:** Click on any of the 8 "red" players in the scene to select and control them.
* **1st / 3rd Person View:** When controlling a player, press 'V' to switch between a third-person and an immersive first-person camera view.
* **Advanced Emote System:**
    * Use keys `1-6` to make your character express emotions: Happy, Wave, Love, Surprise, Talk, and Excited.
    * **AI-Driven Reactions:** Nearby non-player characters (NPCs) will detect your emote and respond with their own context-aware reaction!
* **Collision Detection:** Players cannot walk through solid objects like houses and structures, providing a more realistic experience.
* [cite_start]**Dynamic World:** The environment is alive with a spinning windmill, animated animals (sheep and rabbits)[cite: 7], and a procedurally managed "infinite" landscape.
* **Interactive UI:** The on-screen information panels and emote bar are context-aware, appearing only when you are in Player Control mode.

## 🛠️ Tech Stack

* **Three.js:** For all 3D rendering, scene management, and camera logic.
* **JavaScript (ES6+ Modules):** For all application logic, including player control, AI, and interactivity.
* **HTML5 & CSS:** For the user interface overlays (info panels, emote bar, loading screen).

## 🚀 Getting Started

To run this project locally, you will need to use a local web server. This is because modern browsers block loading ES6 modules (like Three.js) directly from the file system (`file:///...`) due to CORS security policies.

The easiest way is to use the `live-server` NPM package.

### Prerequisites

* [Node.js](https://nodejs.org/en/) (which includes npm)
* A modern web browser (Chrome, Firefox, Edge)

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/avadh-k/Virtual-Village](https://github.com/avadh-k/Virtual-Village)
    cd Virtual-Village
    ```

2.  **Install `live-server`** (if you don't have it):
    ```bash
    npm install -g live-server
    ```

3.  **Run the server:**
    From inside the `Virtual-Village` directory, simply run:
    ```bash
    live-server
    ```

4.  Your default web browser will automatically open to `http://127.0.0.1:8080` (or a similar port), and the project will load.

## 🎮 How to Use (Controls)

The controls change depending on your camera mode.

### 🎥 Free Camera Mode (Default)

This mode is for exploration.
* **Mouse Drag:** Rotate the camera view.
* **Scroll Wheel:** Zoom in and out.
* **Arrow Keys:** Move the camera across the landscape.
* **Click on a Player:** Selects that player and switches to `Player Control Mode`.

### 🎮 Player Control Mode

This mode is for interacting as a character.
* **Arrow Keys:** Move the player (forward, backward, turn left, turn right).
* **Mouse Drag:** Rotate the camera around the player.
* **Spacebar:** Jump.
* **`F` Key:** Toggle back to `Free Camera Mode`.
* **`V` Key:** Toggle between 3rd-person and 1st-person view.
* **`ESC` Key:** Exit control and return to `Free Camera Mode`.
* **`1-6` Keys:** Show an emote.
    * **1:** 😊 Happy
    * **2:** 👋 Wave
    * **3:** ❤️ Love
    * **4:** 😮 Surprise
    * **5:** 💬 Talk
    * **6:** ⚡ Excited


### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/Juixe7/Virtual-Village-Setup-.git
   cd threejs-village-landscape

2. **Install dependencies**
   ```bash
   npm install
3. Run the development server
  ```bash
  npm run dev
