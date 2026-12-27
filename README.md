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

## Design (foreground matches the mockup)
- **Hero layout** — pill with sparkle icon, two-line headline with a gradient on "Intelligent AI", icon chips (Python, React, FastAPI, LangChain, Docker), gradient View Projects button, stats card with a glowing top edge.
- **Right cards** — Education, Experience (progress segments + animated waveform), Tech Stack and Quick Info (location and email), each with a cyan-to-violet glowing edge. Every other card on the page gets a softer version of the same edge.
- **Navigation** — HK mark with a divider, a bold active link with a cyan underline that follows the section you are in, and a glowing blue-to-violet "Hire Me" pill.
- **What I Build** — a pill and large heading, then four illustrated cards (RAG flow, neural net with loss chart, face mesh, browser-to-server diagram). Each has its own glow colour, tag chips and an arrow. The pictures are inline SVGs inside `.build-media`, so they can be edited like any other markup.
- **Full-Stack dashboards** — the Full-Stack Deployment and Full-Stack AI Apps cards have a divider between the text and a dashboard made of real HTML and SVG (notebook, Eval & MLflow, infrastructure list, testing, deploy). Everything inside `.dash` is sized in `em`, and `.dash` sets 1em to 1/86 of its width, so the whole dashboard scales with the card; under 760px the panels stack. The numbers shown (98.4% Acc, 96% Coverage, Loss 0.02, Latency 42ms, Precision 98.4%, Recall 91.5%, the test badges) are sample values from the design. Replace them with your real results, or remove them.
- **Experience timeline** — a pill and heading, then a centre line (cyan to violet to blue) with the three roles alternating left and right. Each role has a coloured badge, a curve down to a glowing node on the line, a date label with a duration chip, bullet points and tag chips. Under 900px the line moves to the left edge and the roles stack. The text is in `index.html` inside `.tl-item` blocks; change `tl-cyan`, `tl-violet` or `tl-blue` to change an entry's colour.
- **Selected Projects** — a "FEATURED WORK" pill and heading with sparkles, then three project cards that reuse the `.build-card` layout (picture panel, title, text, tag chips, arrow) with their own glow colours (`proj-blue`, `proj-purple`, `proj-teal`). The pictures are inline SVGs inside `.build-media`.
- **Technical Skills** — an "EXPERTISE & CAPABILITIES" pill and heading, then four open columns (icon, title, skill chips) split by glowing vertical lines, with a glowing horizontal line below. Certifications (chips with award icons) and Activities (a glowing vertical timeline of dots) sit side by side underneath. The skill lists are in `index.html` as `.skill-chips` spans.
- **Architecture cards** — charcoal cards with a cyan glow on the top-left and violet on the bottom-right. Each has a label pill, a title with a gradient first word, and a check list. The Agentic RAG diagram is drawn on a fixed-ratio canvas with real connector lines and arrows (`.rag-diagram`), and stacks into a simple column on phones. The MLOps diagram has glowing boxes and an "Infrastructure & Orchestration" band with a network pattern.

The background (black page behind the frame animation) is the original and is left untouched. Only the floating cards, text and foreground elements are styled.

- **Highlights & Interests** — a "PROFESSIONAL OVERVIEW" pill and heading, then three open columns (Key Highlights, Career Interest, Additional Interests). Each has a thick glowing bar on the left (cyan, violet, teal), a numbered badge, a line icon, a small label, a title and a check list. The text is in `index.html` inside `.hl-col` blocks.

- **Copilot demo** — an "INTERACTIVE DEMO" section after Selected Projects. Visitors pick one of three sample questions and a simulated Agentic RAG run plays out: retrieve (chunks appear), rerank (relevance bars fill and the best chunk moves to the top), reason (the agent picks its sources), then a typed answer with citations. It is clearly labelled as a simulation. No model is called, and the documents and answers are made-up samples. To change them, edit the `demoData` list in `effects.js` (section 7) and the three `.demo-q` buttons in `index.html`. With "reduce motion" on, the run is instant.
- **Education** — an "ACADEMIC BACKGROUND" pill and heading, then four cards in a 2x2 grid (B.Tech, Diploma, 12th, 10th), each with its own glow colour, an icon badge, the institution, a date chip and a highlighted score chip. One column on phones.
- **CV card** — a "RESUME" pill and heading above the spinning 3D card. The faces now share the glow, an HK badge and small icons. The card behaviour in `effects.js` is unchanged.
- **Contact and footer** — a "LET'S COLLABORATE" pill, a large headline, a row with "Available for Select Roles & AI Consulting", the "Get in Touch" button and "Bhopal, India • Open to Relocate", with network drawings on each side (inline SVG, hidden on phones). The footer has three link pills (LinkedIn, GitHub, email) and a bottom line with the copyright and "Designed for the Future".
- **Two nav looks** — the nav has two versions that are one word apart. `<header class="glass-nav nav-style-plain">` gives the plain gradient HK mark with a dot on the underline. Remove `nav-style-plain` to get the boxed HK mark with a diamond.

## Accessibility and device polish
- A "Skip to content" link appears on the first Tab press.
- Every link and button shows a cyan focus ring for keyboard users.
- With "reduce motion" turned on, smooth scrolling, the waveform and button transitions are switched off (the hero glitch and card tilt already were).
- On phones with a notch or home indicator, the nav and the Sound button stay clear of them (`viewport-fit=cover` plus safe-area padding).

## Housekeeping
Rules left over from earlier versions of the Education, Experience, Projects and footer sections were removed from `style.css` (65 rules, about 7 KB). Each removed rule used a class that no longer appears in `index.html` or the scripts. Before and after, the computed style of all 1,592 elements and pseudo-elements was identical at 1440px and 390px wide.
