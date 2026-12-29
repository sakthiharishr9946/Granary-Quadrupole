# Granary Quadrapole

A 2D physics puzzle built with pure HTML, CSS, vanilla JavaScript, and Canvas. Guide an ion beam through farm-industrial tubes by flipping pink and cyan magnet stations to fill grain bins and save the harvest.

## Planned Gameplay & Rules

- **Pink magnets:** Focus the beam horizontally and widen it vertically.
- **Cyan magnets:** Focus the beam vertically and widen it horizontally.
- **Click stations** to flip polarity and preview the live beam path.
- **Start Beam / `Space`:** Release ions toward the grain bins.
- **`H`:** Hint · **`Q`:** Ionizer · **`E`:** Lightning Shield (when available).
- Direct level entry with no character introductions, dialogue, or cutscenes.

## Planned Levels

1. **First Light** — Straight tube and five pink magnets.
2. **The Long Way Down** — Longer winding tube.
3. **Hammer Rush** — Locked magnets and timed clogging hoppers.
4. **Two Bins One Beam** — Split paths to rice and wheat bins with a hopper and locked magnet.
5. **Storm Over Kibigaoka** — Two difficult branches, hoppers, locked magnets, and periodic lightning.

## Project Setup

- `index.html` — Links `style.css` and `script.js`, mounts the `1280×720` `<canvas>`.
- `style.css` — Manga-style farm/industrial palette (pink, cyan, gold) and responsive framing.
- `script.js` — Initializes the `1280×720` 2D canvas and renders the initial title screen.

Open `index.html` in a modern browser to view the initialized canvas.
