# G0209: Boxing Timing

**Genre:** Sports  
**Difficulty:** Easy (fair, learnable timing windows)  
**Core Mechanic:** Block and counter attacks using visual timing cues.

An original 2D HTML5 Canvas & vanilla JavaScript boxing timing game featuring procedural canvas fighters, shrinking visual timing rings, directional high/low blocks, feints, shifting ring geometry, WebAudio procedural sound effects, mobile touch controls, and 5 progressive single-screen arenas.

---

## Gameplay Objective

Cleanly **block** incoming opponent strikes inside their visual timing cue windows, then **counter** during the golden counter arc to score combo multipliers and knock out your opponent (or win by decision when the round clock expires).

---

## Controls

### Desktop (Keyboard)
| Key | Action |
| :--- | :--- |
| `A` or `←` | **Block** (High Guard in Levels 4–5) |
| `D` or `→` | **Block** (Low Guard in Levels 4–5) |
| `Space` (or `W` / `↑`) | **Counter** (strike during the golden counter window) |
| `S` or `↓` | **Dodge / Slip** (brief invulnerability frames) |
| `P` or `Esc` | **Pause / Resume** |
| `R` | **Quick Restart** |

### Mobile / Touch
- Responsive on-screen buttons (`BLOCK HIGH`, `BLOCK LOW`, `DODGE`, `COUNTER`) appear automatically on touch devices and can also be toggled via the **TOUCH** HUD button.

---

## Levels (5 Arenas)

1. **Level 1 – Gym Warm-Up** *(Coach Vance)*  
   Low-hazard training room with slow attacks, large visual cues, an interactive tutorial overlay, and no countdown pressure.
2. **Level 2 – Shifting Ring** *(Marco "Piston" Cruz)*  
   Adds a 75-second countdown timer and shifting hydraulic ring geometry/ropes that move dynamically during the bout.
3. **Level 3 – Rhythm Sparring** *(Kora "Tempo" Lin)*  
   Introduces 2–3 attack combo chains, shorter cue windows, and purple **FEINT** cues that must not be blocked early.
4. **Level 4 – Spotlight Showdown** *(Dante "Prism" Mercer)*  
   Introduces color-and-shape-coded **HIGH** (cyan diamond) and **LOW** (coral hexagon) attacks requiring matching guards amid sweeping arena spotlights.
5. **Level 5 – Regional Champion** *(Viktor "Apex" Hale)*  
   Championship title bout featuring 3 escalating phases, faster combos, and a **Focus/Stamina** meter that drains on misses and regenerates on clean blocks and counters.

---

## How to Run Locally

Because the game uses ES modules (`<script type="module">`), serve the folder with any static HTTP server:

```bash
# Using Python 3
cd g0209-boxing-timing
python -m http.server 8080
```

Then open `http://localhost:8080` in any modern desktop or mobile browser.

### Deploy to Vercel
The project is pure static HTML/CSS/JS with `vercel.json` included and deploys directly with zero build step.

---

## Project Rules & Design Standards

- **Original Assets:** All fighter silhouettes, animations, arena backdrops, UI, and WebAudio SFX are procedurally generated in original code with zero borrowed or copyrighted assets.
- **Timing & Grading:** Blocks are graded as `PERFECT!`, `GOOD!`, `LATE`, or `MISS` with floating feedback, combo multipliers (`x1.0` to `x3.0`), hit-stop freeze frames, and camera shake.
- **Persistence:** Level unlocks, star ratings (`1–3` stars), best scores, and sound mute state are safely stored in `localStorage`.
- **Architecture:** Modular ES6 files (`config.js`, `storage.js`, `input.js`, `collision.js`, `particles.js`, `fighter.js`, `cue.js`, `combat.js`, `arena.js`, `ai.js`, `levels.js`, `hud.js`, `screens.js`, `audio.js`, `game.js`) running on a 60 FPS fixed-timestep loop (`requestAnimationFrame`).
