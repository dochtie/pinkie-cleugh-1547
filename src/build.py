#!/usr/bin/env python3
"""Packages the Battle of Pinkie Cleugh (1547) 2D painted map simulation into one
offline-ready index.html beside voice/, music/, and sfx/ with zero external requests."""

import json
import os

ROOT = "/home/antigravity/pinkie-simulation"
SRC = os.path.join(ROOT, "src")

def read_text(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()

battle_data = json.loads(read_text(os.path.join(ROOT, "battle-data.json")))
audio_manifest = json.loads(read_text(os.path.join(ROOT, "audio-manifest.json")))

styles_css = read_text(os.path.join(SRC, "styles.css"))
story_js = read_text(os.path.join(SRC, "story-data.js"))
map_js = read_text(os.path.join(SRC, "map-painter.js"))
crowd_js = read_text(os.path.join(SRC, "crowd-renderer.js"))
app_js = read_text(os.path.join(SRC, "app.js"))

def safe_json(obj):
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>The Battle of Pinkie Cleugh (10 September 1547)</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%231f466b'/%3E%3Cpath d='M16 4l2.8 9.2L28 16l-9.2 2.8L16 28l-2.8-9.2L4 16l9.2-2.8z' fill='%23f5ede0'/%3E%3C/svg%3E" />
  <style>
{styles_css}
  </style>
</head>
<body>
  <main class="app" id="appRoot">
    <!-- Top (phone) / Left (wide screen): Interactive Painted 2D Map -->
    <section class="map-stage" id="mapStage" aria-label="Interactive painted battlefield map">
      <canvas id="mapCanvas" aria-label="Interactive top-down painted map of the Battle of Pinkie Cleugh, 10 September 1547. Drag to pan, scroll or pinch to zoom, click any army group or landmark to inspect."></canvas>

      <!-- Theatre Mode return pill (desktop full-map view) -->
      <div class="theatre-banner" id="theatreBanner" hidden>
        <span id="theatreTitle">Step 7 · The hedgehog</span>
        <button type="button" id="btnExitTheatre">Show Story Folio</button>
      </div>

      <!-- Top-Right HUD: Style sample jump & Time-of-day dial -->
      <div class="map-hud-top">
        <button type="button" class="sample-pill jump-pill" id="samplePill" title="Jump to the finished Step 7 Pike Hedgehog style sample">
          Jump to Style Sample (Step 7) →
        </button>
        <div class="clock-pill" aria-label="Time of day">
          <svg class="clock-dial" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#fbf6eb" stroke="#58493a" stroke-width="1.5"/>
            <line id="clockHourHand" x1="12" y1="12" x2="12" y2="6.5" stroke="#221a13" stroke-width="1.9" stroke-linecap="round"/>
            <line id="clockMinHand" x1="12" y1="12" x2="12" y2="4.5" stroke="#8f261e" stroke-width="1.2" stroke-linecap="round"/>
            <circle cx="12" cy="12" r="1.4" fill="#221a13"/>
          </svg>
          <span id="clockLabel">6 am</span>
        </div>
      </div>

      <!-- Engraved Brass Cartographer's Instrument Rail -->
      <div class="map-tools" aria-label="Map zoom and layer controls">
        <div class="map-tool-group">
          <button type="button" class="map-tool-btn" id="btnZoomIn" title="Zoom in (+)" aria-label="Zoom in">+</button>
          <button type="button" class="map-tool-btn" id="btnZoomOut" title="Zoom out (−)" aria-label="Zoom out">&minus;</button>
          <button type="button" class="map-tool-btn" id="btnRecenter" title="Recenter story camera (0)" aria-label="Recenter camera">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>
          </button>
        </div>

        <div class="map-tool-group">
          <button type="button" class="map-tool-btn" id="btnThenNow" title="Compare 1547 with Wallyford today (T)" aria-label="Compare 1547 with today" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/></svg>
          </button>
          <button type="button" class="map-tool-btn" id="btnLayers" title="Map layers (contours, labels, arrows)" aria-label="Map layers" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>
          </button>
          <button type="button" class="map-tool-btn desktop-only-tool" id="btnTheatre" title="Expand map to full width (F)" aria-label="Toggle full-map theatre mode" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
          </button>
        </div>
      </div>

      <!-- 1547 ⇄ Today Comparison Popover -->
      <aside class="tool-popover" id="thenNowPopover" hidden role="region" aria-label="Compare 1547 with Wallyford today">
        <div class="tool-popover-head">
          <span>1547 &harr; Wallyford Today</span>
          <button type="button" class="tool-popover-close" id="closeThenNow" aria-label="Close">&times;</button>
        </div>
        <div class="then-now-labels">
          <span>1547 map</span>
          <span id="thenNowPct">0%</span>
          <span>Today</span>
        </div>
        <input type="range" class="then-now-slider" id="thenNowSlider" min="0" max="100" value="0" aria-label="Today overlay opacity" />
        <p class="then-now-hint">Fade today’s East Coast railway, A1 road, Salter’s Road memorial and Wallyford over any moment of the battle.</p>
      </aside>

      <!-- Map Layers Popover -->
      <aside class="tool-popover" id="layersPopover" hidden role="region" aria-label="Map display layers">
        <div class="tool-popover-head">
          <span>Map Layers</span>
          <button type="button" class="tool-popover-close" id="closeLayers" aria-label="Close">&times;</button>
        </div>
        <label class="layer-toggle"><input type="checkbox" id="chkContours" /> Elevation contours (Fa’side Hill)</label>
        <label class="layer-toggle"><input type="checkbox" id="chkLabels" checked /> Map &amp; army labels</label>
        <label class="layer-toggle"><input type="checkbox" id="chkArrows" checked /> Tactical movement arrows</label>
      </aside>

      <!-- Bottom-Left Honest Reconstruction Caveat -->
      <div class="map-hud-bottom">
        <span class="recon-note">Reconstruction · positions are a guess</span>
      </div>

      <!-- Hover tooltip -->
      <div class="map-hover-tip" id="mapHoverTip" hidden></div>

      <!-- Historical Field Dossier Card (Click/Tap ANY division or landmark) -->
      <aside class="group-popover" id="groupPopover" hidden role="status">
        <div class="group-popover-kicker" id="groupPopoverKicker"></div>
        <div class="group-popover-head">
          <span class="group-popover-title" id="groupPopoverTitle"></span>
          <button type="button" class="group-popover-close" id="groupPopoverClose" aria-label="Close dossier">&times;</button>
        </div>
        <p class="group-popover-body" id="groupPopoverBody"></p>
        <div class="group-popover-foot">
          <span class="group-popover-guess">Position is a reconstruction</span>
          <button type="button" class="group-popover-zoom" id="groupPopoverZoom">Zoom in close</button>
        </div>
      </aside>

      <!-- Step 7 Interactive Charge Scrubber Studio (lives on Map on desktop, moves to top of Panel on phone!) -->
      <div class="charge-studio charge-studio-host-map" id="chargeStudio" hidden role="region" aria-label="Step 7 pike hedgehog charge timeline">
        <div class="charge-studio-row">
          <button type="button" class="charge-btn" id="btnChargePlay" aria-label="Pause or resume charge animation">Pause</button>
          <button type="button" class="charge-btn" id="btnChargeSlow" aria-pressed="false" title="Toggle half-speed slow motion">0.5&times;</button>
          <input type="range" class="charge-slider" id="chargeSlider" min="0" max="1000" value="460" aria-label="Scrub through the pike hedgehog charge" />
          <span class="charge-phase-name" id="chargePhaseName">Ditch &amp; impact</span>
        </div>
        <div class="charge-beats" id="chargeBeats">
          <button type="button" class="charge-beat-btn" data-phase="0.10">1. Bracing pikes</button>
          <button type="button" class="charge-beat-btn" data-phase="0.25">2. Cavalry charge</button>
          <button type="button" class="charge-beat-btn" data-phase="0.46">3. Ditch &amp; impact</button>
          <button type="button" class="charge-beat-btn" data-phase="0.78">4. Charge breaks</button>
        </div>
      </div>
    </section>

    <!-- Bottom (phone) / Right (wide screen): Printed Story Folio & Controls -->
    <section class="panel" id="folioPanel" aria-label="Story folio and controls">
      <header class="panel-brand">
        <h1 class="panel-brand-title">Battle of Pinkie Cleugh</h1>
        <span class="panel-brand-date">10 September 1547</span>
      </header>

      <!-- Phone mount slot for Step 7 Charge Scrubber -->
      <div id="phoneChargeMount"></div>

      <div class="panel-scroll" id="panelScroll">
        <div class="step-kicker-row">
          <span class="step-kicker" id="stepKicker">Step 1 of 11 · 6 am</span>
          <span class="step-badge" id="stepBadge" hidden>Animated Style Sample</span>
        </div>

        <h2 class="step-title" id="stepTitle">Dawn</h2>
        <p class="step-body" id="stepBody"></p>

        <figure class="patten-quote" id="pattenQuote" hidden>
          <blockquote id="pattenQuoteText"></blockquote>
          <figcaption id="pattenQuoteAttr"></figcaption>
        </figure>

        <div class="caption-strip" id="captionStrip" hidden aria-live="polite">
          <span class="caption-speaker" id="captionSpeaker"></span>
          <span id="captionText"></span>
        </div>

        <!-- Interactive Focus Chips: click to smoothly fly & inspect any force or landmark -->
        <div class="explore-block" id="exploreBlock">
          <h3 class="explore-heading">Inspect on the field</h3>
          <div class="explore-chips" id="exploreChips"></div>
        </div>

        <div class="army-legend" aria-label="Map key">
          <span class="legend-item">
            <svg class="legend-swatch" viewBox="0 0 24 12" aria-hidden="true">
              <rect x="1" y="2" width="11" height="8" rx="1.5" fill="rgba(31,70,107,0.28)" stroke="#1f466b" stroke-width="1"/>
              <line x1="8" y1="3.5" x2="22" y2="3.5" stroke="#463527" stroke-width="1.2"/>
              <line x1="8" y1="6" x2="23" y2="6" stroke="#463527" stroke-width="1.2"/>
              <line x1="8" y1="8.5" x2="22" y2="8.5" stroke="#463527" stroke-width="1.2"/>
            </svg>
            Scots (blue, pike blocks)
          </span>
          <span class="legend-item">
            <svg class="legend-swatch" viewBox="0 0 24 12" aria-hidden="true">
              <path d="M5,2 Q14,6 5,10 L15,10 Q21,6 15,2 Z" fill="rgba(143,38,30,0.34)" stroke="#8f261e" stroke-width="1"/>
            </svg>
            English (red, winged foot &amp; horse)
          </span>
        </div>

        <div class="review-note" id="reviewNote"></div>
      </div>

      <nav class="controls-dock" aria-label="Simulation controls">
        <div class="daylight-bar" aria-hidden="true" title="Time of day: Dawn gold to Evening twilight"></div>
        <div class="timeline" id="timeline" role="group" aria-label="Jump to step"></div>

        <div class="btn-row">
          <div class="btn-group btn-group-primary">
            <button type="button" class="btn" id="btnPrev" aria-label="Previous step">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
              <span>Back</span>
            </button>
            <button type="button" class="btn btn-primary" id="btnPlay" aria-label="Play or pause voice narration">
              <svg id="btnPlayIcon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>
              <span id="btnPlayLabel">Play</span>
            </button>
            <button type="button" class="btn" id="btnNext" aria-label="Next step">
              <span>Next</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>

          <div class="btn-group btn-group-secondary">
            <button type="button" class="btn btn-know" id="btnKnow">How do we know?</button>
            <button type="button" class="btn btn-icon" id="btnMute" aria-label="Mute or unmute sound" aria-pressed="false">
              <svg id="btnMuteIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg>
            </button>
            <button type="button" class="btn btn-toggle" id="btnMotion" aria-pressed="false" title="Toggle motion or stills">Motion</button>
          </div>
        </div>
      </nav>
    </section>
  </main>

  <!-- "How do we know?" Modal -->
  <div class="modal-backdrop" id="knowModal" hidden role="dialog" aria-modal="true" aria-labelledby="knowModalTitle">
    <div class="modal-card">
      <div class="modal-header">
        <h2 id="knowModalTitle">How do we know?</h2>
        <button type="button" class="modal-close" id="knowClose" aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <section class="know-section">
          <h3>What we know</h3>
          <ul id="knowKnownList"></ul>
        </section>

        <section class="know-section">
          <h3>What we are guessing</h3>
          <p id="knowGuessText"></p>
        </section>

        <section class="know-section">
          <h3>A question to discuss</h3>
          <div class="know-question" id="knowQuestionText"></div>
        </section>

        <section class="know-section">
          <div class="know-caveat">
            <strong>Whose story is this?</strong> William Patten travelled with the English army and published his account in 1548. No Scottish soldier’s account is used here, and the exact location of every group of soldiers is uncertain.
          </div>
        </section>

        <section class="know-section">
          <h3>Browser Controls &amp; Shortcuts</h3>
          <div class="kbd-grid">
            <div><kbd>&larr;</kbd> <kbd>&rarr;</kbd> Previous / next step</div>
            <div><kbd>Space</kbd> Play / pause audio</div>
            <div><kbd>+</kbd> <kbd>&minus;</kbd> Zoom map in / out</div>
            <div><kbd>0</kbd> Recenter story camera</div>
            <div><kbd>T</kbd> Toggle 1547 &harr; Today</div>
            <div><kbd>F</kbd> Full-map theatre mode</div>
            <div><kbd>M</kbd> Mute / unmute sound</div>
            <div><kbd>H</kbd> How do we know?</div>
          </div>
        </section>

        <section class="know-section">
          <h3>Sources</h3>
          <ul class="sources-list">
            <li>William Patten, <em>The Expedition into Scotland</em> (1548), Text Creation Partnership, A09164.</li>
            <li>Historic Environment Scotland, Inventory of Historic Battlefields, BTL15.</li>
            <li>Wikipedia, “Battle of Pinkie” (modern casualty estimates).</li>
          </ul>
        </section>
      </div>
    </div>
  </div>

  <script>
window.PINKIE_BATTLE_DATA = {safe_json(battle_data)};
window.PINKIE_AUDIO_MANIFEST = {safe_json(audio_manifest)};
  </script>
  <script>
{story_js}
  </script>
  <script>
{map_js}
  </script>
  <script>
{crowd_js}
  </script>
  <script>
{app_js}
  </script>
</body>
</html>
"""

out_path = os.path.join(ROOT, "index.html")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(html)
print(f"Built {out_path} ({len(html):,} bytes)")
