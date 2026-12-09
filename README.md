# Harsh Kapoor — AI/ML & Full-Stack Portfolio

Scroll-driven 240-keyframe portrait animation with frosted glassmorphism portfolio sections layered directly over the canvas.

## Requirements
- **Node.js 18+** (no external npm dependencies required; `server.js` uses only Node.js built-in modules `http`, `fs`, and `path`).

## Run on Localhost in VS Code
1. Extract the ZIP archive and open the folder in VS Code.
2. Open the integrated terminal (`Ctrl+\``) and run:
   ```bash
   node server.js
   ```
   (or `npm start`, or press `F5` using the included `.vscode/launch.json` configuration).
3. Open **http://localhost:5502** in your browser.
   *(Set `PORT=3000` before running if you want a custom port.)*

## Project Structure
- `index.html` — Portfolio structure and all glassmorphism sections
- `style.css` — Fixed canvas stage, glassmorphism cards, and responsive layout
- `script.js` — Frame preloading/decoding, scroll progress tracking, exponential damping, and `smootherstep` blending
- `server.js` — Zero-dependency Node.js static file server
- `images/` — 300 source JPEG frames (`ezgif-frame-001.jpg` to `ezgif-frame-300.jpg`)
- `package.json` — Project metadata and `start` script
- `.vscode/` — VS Code launch and task configurations
