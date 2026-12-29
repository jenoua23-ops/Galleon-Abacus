# Galleon Abacus

Galleon Abacus is a pirate-themed 2D maritime counting and optical mirror puzzle game built with vanilla HTML, CSS, and JavaScript.

## Play

Open `index.html` directly in a modern browser, or serve the project folder with any static web server.

```powershell
npx --yes serve .
```

## Features

- 20 sequentially unlocked playable levels
- Soroban-style abacus counting
- Rotating mirror beam puzzles
- Live mirror, beam, and abacus validation
- Countdown timers and restart controls
- Two hints per level
- Three-star scoring and persistent best scores
- Sequential completion progress restored after refresh
- Separate victory and defeat results screens
- Background music, click, mirror, success, and failure audio
- Responsive mobile, tablet, and desktop layouts
- Touch, mouse, and keyboard controls
- Reduced-motion support

## Production Build

The `dist/` folder contains the deployable production build:

- `index.html`
- `style.css`
- `script.js`
- `assets/images/`

To rebuild it locally, copy the four production entries above into a new `dist/` folder.

## GitHub Pages

The production build is deployed from the `gh-pages` branch. The Pages URL is:

`https://jenoua23-ops.github.io/Galleon-Abacus/`

## Controls

- Click/tap beads or drag/swipe them along their rods
- Arrow keys move and slide focused beads
- Click/tap mirrors to rotate them 90 degrees
- `Z` or `Ctrl+Z` undo
- `R` resets beads
- `Esc` opens/closes the pause menu

## Project Files

- `index.html` — application structure and screens
- `style.css` — graphics, responsive layout, and animation
- `script.js` — puzzle logic, progression, scoring, timer, hints, audio, and persistence
- `assets/images/` — local SVG artwork
- `dist/` — production build
