# Battle of Pinkie Cleugh (10 September 1547)

An interactive, flat 2D top-down painted-map simulation explaining the **Battle of Pinkie Cleugh (1547)** in East Lothian, Scotland, built with plain HTML/CSS/JS and 2D Canvas (zero 3D, zero video, zero external dependencies).

## Live Demo (GitHub Pages)
- **Full 11-step interactive map:** https://dochtie.github.io/pinkie-cleugh-1547/
- **Direct link to Step 7 style sample (*The hedgehog*):** https://dochtie.github.io/pinkie-cleugh-1547/#step=7

## Features
- **Painted Tudor 2D Cartography:** Hand-crafted terrain relief across Musselburgh, Inveresk, the River Esk, Howe Mire, Fa'side Hill & Castle, Prestonpans, and the Firth of Forth.
- **Interactive Browser Controls:**
  - Drag to pan, scroll/pinch/double-click to zoom right down to individual 5-metre Scottish pikes and armoured English cavalry, plus one-click Recenter (`0`).
  - **Step 7 Charge Scrubber Studio:** Play/Pause, `0.5×` slow-motion, `0–100%` scrubber, and 4 clickable historical beats (*Bracing pikes*, *Cavalry charge*, *Ditch & impact*, *Charge breaks*).
  - **1547 ⇄ Wallyford Today** live opacity comparison slider (`T`).
  - **Map Layers** popover (Elevation Contours, Map Labels, Tactical Arrows) and **Full-Map Theatre Mode** (`F`).
  - Hover & click **Field Dossiers** for divisions and landmarks, plus **"How do we know?"** historical evidence drawers at every step.
- **Offline Audio:** All 43 supplied recordings (`voice/`, `music/`, `sfx/`) served alongside `index.html`, starting only when **Play** is pressed, with live captions and Mute toggle (`M`).

## Rebuilding `index.html`
```bash
python3 src/build.py
```
