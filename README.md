# Echoes of the Grid 🎮

A minimal, grid-based 2D puzzle/stealth game built from scratch using vanilla JavaScript and HTML5 Canvas. The game challenges the player to navigate a pitch-black maze where visibility is entirely dependent on sound waves and sonar mechanics.

## 🚀 Live Demo
Play the game instantly in your browser here: **[Insert your GitHub Pages link here]**

---

## 🕹️ Gameplay Mechanics
- **The Blind Grid:** The game world defaults to absolute darkness. The walls, enemies, and exits are completely invisible.
- **Sonar Step:** Every movement step the player takes generates an expanding circular sound wave, briefly illuminating the structural layout of the maze.
- **Distraction Stones:** Players can click anywhere on the canvas to throw a stone, generating a massive, slow-expanding distraction ring to pull enemy guards away from their patrol paths.
- **Win/Loss Conditions:** Slip past the patrolling units to reach the green Exit block. Getting caught by an enemy guard triggers a system failure.

---

## 🛠️ Technical Specifications & Architecture

### 1. State Machine AI
The enemy units utilize a localized Finite State Machine (FSM) to switch dynamically between execution states based on environmental audio inputs:
- `PATROL`: Guards march linearly along a pre-defined array grid of waypoints.
- `INVESTIGATE`: When an expanding "Distraction Wave" intersects the enemy bounding box, the guard breaks patrol and travels directly to the sound epicenter, standing suspicious for a set window frame timer before returning.

### 2. Illumination Collision Mathematics
Visibility is calculated frame-by-frame inside the core animation loop using Euclidean distance check parameters. Objects only render if they fall within the expanding shockwave radius:

$$\text{distance} = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$$

---

## 📁 Repository Structure
```text
├── index.html          # Game window framework & DOM structure
├── style.css           # Terminal/Arcade visual layout styling
└── js/
    ├── game.js         # Central engine execution loop & input controllers
    ├── map.js          # 2D array grid matrix matrix & map parsing
    ├── player.js       # Player node control mechanics & step-wave triggers
    ├── enemy.js        # Guard waypoint navigation & State Machine AI
    └── wave.js         # Wave expansion vectors & collision math engine
