# Shreesha R — Interactive Portfolio

An interactive, single-page developer portfolio designed around a multi-stage reveal flow (**Entry Gate → Glitch Portrait Reveal → Introduction → Resume Dossier**). Built with pure HTML, CSS, and Vanilla JavaScript with zero external frameworks.

🔗 **Live Site:** [https://shreesha-171.github.io/Shreesha-s-Portfolio/](https://shreesha-171.github.io/Shreesha-s-Portfolio/)

---

## ✨ Key Features

- **Drag-to-Top Entry Curtain:** Full-viewport crimson gate with radial corner vignetting and touch/mouse vertical drag physics (plus click and keyboard accessibility fallbacks).
- **5-Second Cyber Glitch Image Reveal:** Clicking the portrait frame triggers a 60fps HTML5 `<canvas>` decryption sequence featuring RGB chromatic channel splitting, horizontal slice tearing, CRT scanlines, and a live signal-lock progress readout before stabilizing into the clear portrait.
- **Synchronized Audio Engine:** Automatically starts background music (`assets/music.mp3`) upon image reveal, complete with an animated equalizer toggle pill and a built-in Web Audio API ambient chord synthesizer fallback.
- **Dynamic Twin-Box Layout:** Uses `ResizeObserver` to match the **Details** card dimensions identically to the portrait's natural aspect ratio without cropping or stretching, paired with 3D perspective tilt hover effects and a cursor spotlight.
- **Interactive Resume Sections:**
  - **About & Quick Stats:** Overview of academic background, internships, and deployed systems.
  - **Education Timeline:** B.E. in Computer Science & Engineering (NHCE) and Diploma in CSE (MEI Polytechnic).
  - **Filterable Tech Stack:** Category filtering across Languages, Web & AI, Cloud & DevSecOps, and Databases.
  - **Featured Projects:** Highlights *ShadowSide Route Map*, *Secure Online Examination System*, *Automotive Dealership AI Lead Qualifier*, and *Intellectual Resume Retrieval System*.
  - **Experience & Certificate Lightbox:** Internship cards for Learner's Byte, CySecK (IISc), Ecoders, and AWS/NPTEL with an interactive modal certificate viewer.

---

## 🛠️ Technologies Used

- **Markup & Styling:** HTML5, CSS3 (Flexbox, CSS Grid, Custom Properties, Backdrop Filters, Keyframe Animations)
- **Scripting & Browser APIs:** Vanilla JavaScript (ES6+), HTML5 `<canvas>` 2D Context, Web Audio API, `ResizeObserver`, Clipboard API

---

## 📂 Project Structure

```text
shreesha-portfolio/
├── index.html               # Multi-stage portfolio structure & modal markup
├── style.css                # Dark crimson theme, vignetting, animations & responsive rules
├── script.js                # Drag curtain, glitch canvas engine, audio synth & UI filters
├── README.md                # Project documentation
└── assets/
    ├── profile.jpg          # Portrait photo used in the reveal frame
    ├── music.mp3            # Background audio triggered on image reveal
    ├── cert.jpg
    ├── cert.jpg
    ├── cert.jpg
    └── cert.jpg
