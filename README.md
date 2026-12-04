# G0209: Boxing Timing

**Genre:** Sports  
**Difficulty:** Easy (fair, learnable timing windows)  
**Core Mechanic:** Block and counter attacks using visual timing cues.

An original 2D HTML5 Canvas & vanilla JavaScript boxing timing game featuring procedural canvas fighters, shrinking visual timing rings, directional high/low blocks, feints, shifting ring geometry, WebAudio procedural sound effects, mobile touch controls, and 5 progressive single-screen arenas.

---

## How to Play (Simple Guide)

1. **Wait for the ring to shrink** toward the inner circle.
2. **Block on time** by pressing `A`, `D`, or clicking **BLOCK** right as the ring touches the circle.
3. **Hit back (Counter)!** When the gold **COUNTER!** ring pops up, press `SPACE` or click **COUNTER** to land a big punch!
4. **Special Cues:**
   - **Purple `WAIT!`:** It's a fake punch — do not block!
   - **Blue `HIGH ▲`:** Press `A` / `←` (or click **HIGH ▲**).
   - **Orange `LOW ▼`:** Press `D` / `→` (or click **LOW ▼**).

---

## Controls

### Desktop (Keyboard)
| Key | Action |
| :--- | :--- |
| `A` or `←` | **Block** (or **High Block** in Levels 4–5) |
| `D` or `→` | **Block** (or **Low Block** in Levels 4–5) |
| `Space` (or `W` / `↑`) | **Counter** (hit back when the gold ring shows) |
| `S` or `↓` | **Dodge** (duck away anytime) |
| `M` | **Mute / Unmute** sound |
| `P` or `Esc` | **Pause / Resume** |
| `R` | **Restart** |

### Mouse & Mobile Touch
- Click or tap the on-screen buttons (**BLOCK**, **DODGE**, **COUNTER**) at the bottom of the screen.

---

## Levels (5 Arenas)

1. **Level 1 – Gym Warm-Up** *(Coach Vance)*  
   Slow punches with big timing rings and no timer. Great for practicing!
2. **Level 2 – Shifting Ring** *(Marco "Piston" Cruz)*  
   The ring moves side to side while a 1-minute (60s) timer counts down.
3. **Level 3 – Rhythm Sparring** *(Kora "Tempo" Lin)*  
   Opponents throw 2–3 punches in a row and mix in purple **WAIT!** fake punches.
4. **Level 4 – Spotlight Showdown** *(Dante "Prism" Mercer)*  
   Match **Blue HIGH ▲** (`A`) and **Orange LOW ▼** (`D`) blocks under stadium spotlights.
5. **Level 5 – Regional Champion** *(Viktor "Apex" Hale)*  
   The final championship fight! Keep your green **Focus** bar filled by blocking cleanly.

---

## How to Run Locally

1. **Direct Launch (Zero Server Needed):** Double-click `index.html` directly in File Explorer to play — all CSS and JS modules are bundled inline inside `index.html`, with graceful fallback if opened standalone.
2. **Or via Local Server:**
   ```bash
   cd g0209-boxing-timing
   python -m http.server 8000
   ```
   Then open `http://localhost:8000`.

### Rebuilding `index.html` from Modular Sources
After editing any file in `css/` or `js/`, run:
```bash
python build.py
```

### Deploy to Vercel
The project is pure static HTML/CSS/JS with `vercel.json` included and deploys directly with zero build step.

---

## Project Rules & Design Standards

- **Original Assets:** All fighter silhouettes, animations, arena backdrops (`assets/backgrounds/`), UI, and WebAudio SFX are original to this project with zero borrowed or copyrighted assets.
- **Timing & Grading:** Blocks are graded as `PERFECT!`, `GOOD!`, `OK!`, or `MISS` with floating feedback, combo multipliers (`x1.0` to `x3.0`), hit-stop freeze frames, and camera shake.
- **Persistence:** Level unlocks, star ratings (`1–3` stars), best scores, and sound mute state are safely stored in `localStorage`.
- **Architecture:** Clean modular sources (`config.js`, `storage.js`, `input.js`, `collision.js`, `particles.js`, `fighter.js`, `cue.js`, `combat.js`, `arena.js`, `ai.js`, `levels.js`, `hud.js`, `screens.js`, `audio.js`, `game.js`) under `window.G0209`, bundled cleanly by `build.py` into `index.html` for universal `file://` and HTTP launch.
