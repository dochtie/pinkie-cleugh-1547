#!/usr/bin/env python3
"""
Portable single-file builder for Battle of Pinkie Cleugh (1547).
Uses the script's own directory (no hard-coded machine paths) so anyone can rebuild index.html.
Embeds IM Fell English (Regular + Italic, SIL OFL) as WOFF2 data URIs, battle-data.json,
audio-manifest.json, zero-chrome CSS, and all JS modules into offline-ready index.html.
"""
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
FONTS = ROOT / "assets" / "fonts"


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def read_b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def build() -> None:
    battle_data = json.loads(read_text(ROOT / "battle-data.json"))
    audio_manifest = json.loads(read_text(ROOT / "audio-manifest.json"))

    font_reg_b64 = read_b64(FONTS / "imfell-regular-subset.woff2")
    font_ita_b64 = read_b64(FONTS / "imfell-italic-subset.woff2")
    ofl_licence = read_text(FONTS / "IMFellEnglish-OFL.txt").replace("*/", "* /")

    css = read_text(SRC / "styles.css")
    js_files = [
        "state.js",
        "gl-terrain.js",
        "gl-figures.js",
        "ink-layer.js",
        "app.js",
    ]
    js_bundle = "\n\n".join(
        f"/* === {name} === */\n" + read_text(SRC / name)
        for name in js_files
    )

    favicon_svg = (
        "data:image/svg+xml,"
        "%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E"
        "%3Crect width='32' height='32' fill='%23EDE4D0'/%3E"
        "%3Cpath d='M5 21 Q16 14 27 11' stroke='%231F3F63' stroke-width='2.5' fill='none'/%3E"
        "%3Cpath d='M5 12 Q16 17 27 21' stroke='%23A3301F' stroke-width='2.5' fill='none'/%3E"
        "%3C/svg%3E"
    )

    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>The Battle of Pinkie Cleugh — 10 September 1547</title>
<link rel="icon" href="{favicon_svg}">
<style>
/*
  IM Fell English (Regular & Italic) — Igino Marini, SIL Open Font License 1.1:
{ofl_licence}
*/
@font-face {{
  font-family: 'IM Fell English';
  src: url('data:font/woff2;base64,{font_reg_b64}') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: block;
}}
@font-face {{
  font-family: 'IM Fell English';
  src: url('data:font/woff2;base64,{font_ita_b64}') format('woff2');
  font-weight: 400;
  font-style: italic;
  font-display: block;
}}

{css}
</style>
</head>
<body>
<main id="stage" aria-label="Battle of Pinkie Cleugh, 10 September 1547 — painted map">
  <canvas id="terrainCanvas" class="layer" aria-hidden="true"></canvas>
  <canvas id="groundCanvas" class="layer" aria-hidden="true"></canvas>
  <canvas id="figuresCanvas" class="layer" aria-hidden="true"></canvas>
  <canvas id="overlayCanvas" class="layer" aria-hidden="true"></canvas>

  <nav id="inkNav" class="ink-nav" aria-label="Map controls">
    <button id="btnPlay" class="ink-word" type="button" aria-pressed="false">▸ Play</button>
    <button id="btnSound" class="ink-word" type="button" aria-pressed="false">Sound on</button>
    <button id="btnKnow" class="ink-word" type="button" aria-pressed="false">How do we know?</button>
    <button id="btnContours" class="ink-word" type="button" aria-pressed="false">Contours</button>
    <button id="btnResetView" class="ink-word" type="button" hidden>← Full map</button>
  </nav>

  <div id="whisperHint" class="whisper-hint" aria-hidden="true">Hold anywhere to look closer, or scroll to zoom</div>
  <div class="recon-note">Reconstruction: positions are a guess</div>

  <input id="daylineRange" class="dayline-hit" type="range" min="1" max="11" value="3" step="1"
         aria-label="Day line: Battle of Pinkie Cleugh timeline (Step 3 of 11, 7 am)">
</main>

<script>
window.PINKIE_BATTLE_DATA = {json.dumps(battle_data, separators=(",", ":"))};
window.PINKIE_AUDIO_MANIFEST = {json.dumps(audio_manifest, separators=(",", ":"))};
{js_bundle}
</script>
</body>
</html>
"""

    out_path = ROOT / "index.html"
    out_path.write_text(html, encoding="utf-8")
    print(f"Built {out_path} ({out_path.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()
