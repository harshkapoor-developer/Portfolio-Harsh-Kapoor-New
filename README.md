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
- `effects.js` — Extra UI effects (scramble text, hero glitch, card tilt, scroll hint, 3D CV card, sound toggle)
- `server.js` — Zero-dependency Node.js static file server
- `assets/` — Put your CV here as `Harsh-Kapoor-CV.pdf` (used by the Download CV button)
- `images/` — 300 source JPEG frames (`ezgif-frame-001.jpg` to `ezgif-frame-300.jpg`)
- `package.json` — Project metadata and `start` script
- `.vscode/` — VS Code launch and task configurations

## Extra Effects (effects.js)
- **Scramble text** — section headings and the hero eyebrow decode from random characters when they scroll into view.
- **Hero glitch** — the hero title glitches once on page load and again on hover.
- **3D tilt** — "What I Build" and project cards tilt toward the mouse (mouse devices only).
- **Scroll hint** — "Scroll to explore" fades out after the first scroll.
- **Alternating side panels** — Education, Experience, Certifications and the CV section sit on alternating sides (`side-panel`, `side-left`, `side-right` classes) so the portrait stays visible. They go full width under 760px.
- **3D CV card** — drag to spin, or press Flip. The Download CV button links to `assets/Harsh-Kapoor-CV.pdf`.
- **Outline footer link** — large outline email that fills and glows on hover.
- **Real-progress loader** — shows how many frames have actually loaded and closes once 40 are ready (or after 8 s). `script.js` sends a `frameprogress` event; the hero scramble and glitch start after the loader closes.
- **Sound toggle** — bottom-right button, off by default. Plays soft hover ticks, click sounds and a flip sound when on.

All motion effects respect `prefers-reduced-motion`, and hover effects only run on devices with a mouse.

## Head tags
`index.html` now has a meta description, theme colour, basic Open Graph tags and an inline "HK" favicon. To get a link preview image, add an `og:image` tag with the full URL of an image once the site is hosted.

## Design (matches the mockup)
- **Night-sky background** — navy gradient with a soft purple haze and twinkling star dots. The portrait canvas uses `mix-blend-mode: screen`, so the frames' black backdrop lets the sky show through. The frames themselves are unchanged.
- **Hero layout** — pill with sparkle icon, two-line headline with a gradient on "Intelligent AI", icon chips (Python, React, FastAPI, LangChain, Docker), gradient View Projects button, stats card with a glowing top edge.
- **Right cards** — Education, Experience (progress segments + animated waveform), Tech Stack and Quick Info (location and email), each with a cyan-to-violet glowing edge. Every other card on the page gets a softer version of the same edge.
- **Navigation** — brand mark, gradient "Hire Me" pill, and an underline that follows the section you are in.

The red glow inside the portrait frames still shows around the head. To make it purple like the mockup, the frames themselves would need to be regenerated.
