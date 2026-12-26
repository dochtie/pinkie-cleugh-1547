# Art direction: rebuild the picture, keep the facts

You are the agent building the Pinkie Cleugh simulation. The owner's verdict on the current version: boring, and clearly AI-generated. This file says why, and what to build instead.

**Order of authority:** the honesty rules and facts in `SIMULATION_BRIEF.md` still win over everything. For look, motion, layout and rendering technology, this file replaces `BUILD_PLAN.md` and overrides the brief where they differ (mainly: WebGL2 is now allowed).

**Do not polish the current renderer.** More detail, textures, tints or panels on top of it will not fix it. Replace the map, crowd and motion code.

## What is wrong now (measured at commit 465ae6a)

| Finding | Evidence |
|---|---|
| **It is a slideshow.** Only Step 7 has animated soldiers. | Steps 3, 5, 8 and 9: 0% of canvas pixels visibly changed over 3 seconds. `renderStepStill` draws every other step. Armies teleport between steps while the camera glides for 0.85 s. |
| **The narrator says something false.** `n05`: "Every figure you can see is one person. Forty thousand of them." | Step 3 draws at most about 2,700 body and head shapes. `drawTroopBlock` caps a 600-man block at 9 × 22 figures. |
| **Labels do the work the picture should do.** | "65 ships": 28 drawn. "15 guns on the high ground": 5 drawn. "The storm of shot": no shot, no smoke, no arrows. "They fly!": still dots. |
| **The ending has no ending.** | All 8,200 lights are there on the first frame. The brief asks for them one by one, then a quiet hold, then modern lines drawing themselves in. |
| **Most of the sound is unused.** | 4 of 5 music tracks and 11 of 13 effects are never played. Play stops at the end of each step. |
| **The land is a blur.** | Terrain is a 640 × 596 noise image stretched to 3200 × 2980, then stretched again on screen. The bog is a green airbrush smudge, the hill an orange one. The Esk is a uniform tube that stops dead in a field. |
| **No light.** | Time of day is a flat tint over the whole canvas. Midday is beige-grey mud. |
| **It looks like an app.** | Parchment cards, brass and walnut, boxed labels, a pill, a tool rail, inspect chips, a legend, a compass, a cartouche, and "Jump to Style Sample" on every screen. A quarter of the desktop is a side panel. |

"Antique parchment, Georgia, brass and a compass rose" is the default AI answer to "historical map". Adding more of it makes the problem worse.

## The idea

**One sheet of paper, 40,000 people, one day, one unbroken shot.**

Everything is ink and pigment on a single huge drawing. Every person is one mark of ink. The same marks camp, march, close up, charge, run and fall. At dusk, 8,200 marks stop, and each becomes a light **in the place where that mark stopped**. The viewer has been watching those people all along. That is the emotional point, and every technical choice below serves it.

### Look at real things first
Before writing code, study these and write ten lines in `docs/look.md` on what you will take from them (line weight, how crowds are massed, how smoke is drawn, what is left empty):
- The Bodleian roll of Pinkie, drawn around 1550, showing the battle as successive scenes: https://digital.bodleian.ox.ac.uk/objects/25975d05-3390-4592-bf8d-0f1ec0c82860/
- A copy of a Pinkie sketch: https://commons.wikimedia.org/wiki/File:Battle_of_Pinkie_sketch,_1547.jpg
- The woodcut battle plans in Patten's 1548 book.

Take the drawing language. Do not copy the images into the page. If you cannot open them, say so; do not describe them from memory.

### Style rules
- **Ink first.** Line varies in weight and breaks. Shape comes from line and mass, not gradients. No airbrushed blobs, radial-gradient glows, drop shadows or bevels.
- **Leave paper empty.** At least a third of a typical frame is quiet, so the armies are what you see.
- **Few pigments.** Start from: paper `#EDE4D0`, ink `#1C1916`, Scots indigo `#1F3F63`, English madder `#A3301F`, sea verdigris `#5F8583`, field ochre `#C9A45C`. Fire and the lights get one warm gold `#FFC867`, **used nowhere else**, so it lands when it appears.
- **Strong values.** Squint at a greyscale screenshot: armies must be the darkest thing on the land by day, and the lights the brightest thing at night.
- **Pigment behaves like pigment.** Washes pool darker at their edges, granulate in the paper tooth, and miss the line slightly.

### Colour and light script
Light is continuous, never a cut or a flat overlay. Compute it from a height field: sun direction gives hillshade on the land and a cast shadow for every person.

| Time | Light |
|---|---|
| Dawn, 6–7 am | Low sun from the east. Very long blue shadows from people, tents, trees and the hill. Mist on the Esk. Sea bright. |
| 8–10 am | Shadows shorten. Cloud shadows start crossing the land. |
| 11.30 am | "Cloudy and lowering" (Patten). Colour drains; the two army colours carry the frame. |
| 12.30 pm | Smoke takes over. The land almost disappears. Muzzle flashes are the only warm colour. |
| 1 pm on | Smoke thins and drifts off a wrecked field. |
| Evening | Slow fall to deep blue. Then gold points. |
| Today | Ordinary clear daylight. Clean and modern, on the same paper. |

The dawn light and exact weather are guesses. Keep that note in "How do we know?".

## The engine

### 1. One clock
Write `state(T)`, a pure function of film time `T`. Steps are bookmarks on `T`. Camera, light, every person, every shot and all smoke derive from `T` and a seed. Then playing, scrubbing backwards, jumping and test screenshots all agree by construction. Do not integrate particle state frame by frame. Ambient life (waves, flags, breathing crowd) may use wall time.

Next and Back should **play the transition** over 2–4 seconds. Jumping on the timeline may cut.

### 2. WebGL2, still flat and top-down
Canvas 2D paths cannot draw this many people at speed. Use raw WebGL2 with instanced quads: no libraries, no 3D camera, no external requests. Keep a still-image fallback if WebGL2 is missing.
- Build textures in code or from data URIs. Images loaded from `file://` taint and fail, and the page must open by double-click.
- One instance per person: block id, slot in block, seed, type. The data holds 38,560 people plus the fled counts; draw them all.
- The vertex shader gets each block's path from a small data texture and works out the person's position. JavaScript should not loop over 40,000 people per frame.
- Cap device pixel ratio at 2. Render smoke at half resolution. Target 60 fps on a laptop and 30+ on a mid-range phone; if slow, cut smoke layers before people.

### 3. People at every scale
At the opening camera (7,700 m wide) a person is well under a pixel. At 300 m wide they are several pixels. So:
- **Far:** each person is a tiny ink speck. Density makes the mass; add a slight ragged edge, banners, and one long shared shadow. It should look like a stain that moves.
- **Middle:** a stroke for the body and one for the weapon. Pikes make the texture.
- **Near (under about 500 m wide):** readable top-down figures: shoulders, bonnet or helmet, weapon, shadow. Make 6–8 variants per type.
- Fade between levels over a zoom range. No popping.
- Scots and English differ by shape at every level: Scots deep dense squares bristling with pikes; English wide thin lines with archers angled at the ends.
- Break the grid. Files bend, gaps open and close, people drift from their slot and return. If you can see rows of dots, it has failed (the zoomed Step 7 view fails this now).

### 4. How they move
- Blocks follow curved paths, not straight lines. Each person starts with a small random delay plus a delay by rank, so motion **ripples** back through a column.
- Columns stretch on the march, bunch at the river, and re-form.
- Straight interpolation from step 3 to 4 walks the army through the Esk about a kilometre from the bridge. Route the crossing by the bridge and nearby banks, and list that route as a guess in "How do we know?".
- Horses accelerate, spread, and arrive unevenly. At the ditch some sink, some swerve, some pull up. The recoil is messy.
- **The rout is the best motion in the piece.** It starts at a few points and spreads through the blocks as a wave over 6–8 seconds. Each pike falls and stays where its owner stood. Then people stream along three branching flows (Leith sands, Edinburgh, most to Dalkeith), thinning and bunching like water.

### 5. Land, sea, smoke
- **Land:** render at screen resolution in a shader, so it stays sharp at any zoom. Strip fields as hand-ruled furrow lines that follow the slope. Fa'side Hill built from hachures plus real hillshade, so it reads as **the high ground** without a label. The bog as reeds, broken water and stipple. The Esk with uneven banks and shoals, tapering, and running off the southern edge instead of stopping.
- **Do not invent data.** Field layout and river detail are decorative; say so.
- **Sea:** engraved wave lines that move slowly and bend round ships and shore.
- **Smoke:** real volume, made from advected noise, drawn as layered ink wash with a hard-ish drawn edge. It is born at a muzzle, rolls downwind, stacks up, and hides people. Let Step 8 get nearly unreadable; that is what Patten described.
- **Arrows:** thousands of short strokes rising in a sheet, with a shadow sheet racing along the ground beneath them. The shadows sell the height.
- **Ships:** all 65, 35 of them fighting ships. **Guns:** all 15 in Step 8.

## The film

The music lengths already give you the structure. Total about 6 min 45 s. The voice fills only 4 min 49 s, so **about two minutes have no words. Protect that silence**; it is where the beauty is.

| Music | Steps | Voice / music |
|---|---|---|
| m1 | 1–3 | 68 s / 88 s |
| m2 | 4–6 | 69 s / 88 s |
| m3 | 7–8 | 68 s / 96 s |
| m4 | 9–10 | 60 s / 82 s |
| m5 | 11 | 24 s / 50 s |

Play runs the whole film through without stopping between steps.

**Shots.** The camera always has a reason to move, and moves slowly.
1. **Dawn.** Blank paper. The coastline is drawn by an unseen pen; pigment bleeds in; the sun lifts and shadows stretch. Title set large, straight on the paper, then gone. No armies.
2. **The wedding.** Stay on the map. Two small ink crowns, one in Scotland and one in England, and a line between them that is drawn, then breaks. As it breaks, ships appear from the edge.
3. **Two armies.** Drift over the fleet to the English camp. On "Every figure you can see is one person", push in until individual people are visible and stirring, then pull back until 40,000 are in frame. **This is the first gasp.** Make the sentence true.
4. **Across the Esk.** Tents fold in a wave. The mass pours over the river. Track with it, a little too slow to keep up.
5. **The galley.** Low over the sea. Flash, a beat, splash and earth. The Highland archers burst apart like startled birds.
6. **Race for the hill.** Both armies and the empty summit in one frame. The gap closes.
7. **The hedgehog.** Push in tight. Silence. Pikes come down in a ripple, front rank first. Ground shakes. Horses fill the frame edge. Impact, stall in the ditch, chaos round the banner, then break. Play it **once** on the clock, not as a 16-second loop.
8. **The storm of shot.** Pull back as guns open one after another along the hill. Smoke closes over everything.
9. **"They fly!"** Through a gap in the smoke, one corner of a block comes loose. Then all of it. Rise high and hold while the land empties. End on the dropped pikes.
10. **Black Saturday.** Movement stops. Blue dusk. One light. Several seconds. Another. Then faster, until all 8,200 are lit, each where a running figure stopped. Then **hold at least 8 seconds with no voice, text or camera move.**
11. **Today.** Railway, then A1, then streets draw themselves as clean lines **over the lights, which stay lit**. Daylight comes up. The lights fade last. "But you do."

No blood or wounds: a figure slows, stops, fades. The number 8,200 and every light's position stay labelled as our choice.

## The interface: almost none
- **Wide screens:** the map fills the window. No side panel. Heading and caption sit on quiet paper at lower left.
- **Phones:** keep map above, words below, with the map at about 65%.
- While playing, show only the caption. Never show body text and a caption of the same words together. Controls fade after 3 seconds and return on touch, pointer or key focus.
- Always reachable: play/pause, back, next, timeline, mute, "How do we know?". Put zoom, layers and then/now in one small menu. Tapping a group for its story stays, as a discovery.
- **Delete:** the "Jump to Style Sample" pill, "Animated Style Sample" badge, preview note, charge studio, inspect chips, legend, cartouche, map frame and big compass. Keep a small scale bar and north mark.
- **Labels** are lettering on the map: no boxes, at most three at once, fading in as the voice names the thing and out again. They follow the ground.
- **At most two short sentences of body text per step**, as the brief says. Steps 5, 7, 9 and 10 are too dense.
- **Type:** one characterful, openly licensed old-style face with real italics (for example IM Fell or EB Garamond), subset and embedded as a data URI, licence included. Patten's words get the best typography on the screen, large and alone.
- Keep "Reconstruction: positions are a guess" visible in small lettering.
- Keep keyboard control, focus rings, `aria` text and contrast. Reduced motion shows a composed still per step with gentle fades.

## Sound
Use only the supplied files, as `AUDIO.md` says.
- Follow each file's `use` in the manifest. Crossfade music. Loop `shore`, `march`, `dusk` and `village` quietly as beds.
- Tie effects to events in `state(T)`: flash first, sound slightly later.
- Drop the music out just before the pikes come down, and again before the first light.
- iPhones ignore `audio.volume`, so today's music would play as loud as the voice there. Over http use Web Audio gain nodes; on `file://` fall back to plain audio elements.
- Pausing must pause, not restart the step (`stopAudio()` throws the position away now).

## Work in this order, with gates

Do not start a stage until the last one passes. Commit each stage with screenshots.

1. **One still frame.** Step 3, both armies, dawn. No UI. Make it extraordinary before anything moves. **Stop and show the owner this frame, plus a 300 m close-up, and wait for a yes.**
2. **40,000 people moving** from Step 3 to Step 4 on the one clock, scrubbing both ways, with frame rate reported.
3. **The rout**, then **the lights** (Steps 9–10). These carry the piece, so build them while there is time to do them well. **Show the owner a recording.**
4. The hedgehog and the storm of shot.
5. Steps 1, 2, 5, 6 and 11, and full-length playback with sound.
6. Interface, "How do we know?", phone, reduced motion.
7. A beauty pass only: fix the three weakest shots. Then do it again.

Also fix `src/build.py`: its root is hard-coded to `/home/antigravity/pinkie-simulation`, so nobody else can build. Use the script's own location.

## How to judge your own work

Look at rendered pictures, never just code. At each gate, capture frames every 5 seconds of film at 1440 × 900 and 390 × 844, and open them. For each, answer in writing:
1. With all text hidden, can you tell what is happening?
2. Would someone stop scrolling for this frame? What exactly would stop them?
3. Does anything look like a default: a soft blob, an even grid, a boxed label, a uniform line?
4. Where does the eye go first, and is that the story?

"Museum-grade", "breathtaking" and "stunning" are not findings, and nor is a comment in the code that says so. Name what is weak.

**Automatic checks**
- Every playing step: visible pixel change across any 3 seconds, except the hold in Step 10.
- People drawn equals people in the data. Ships 65, guns 15 in Step 8, lights 8,200.
- `state(T)` gives the same picture when reached by playing, scrubbing back or jumping.
- No console errors and no external requests; opens from `file://` as well as from GitHub Pages.
- Every quote and number matches `SIMULATION_BRIEF.md`.

## Keep
`battle-data.json`, the audio, the manifest, the "known / guess / question" text, the deep links (`#step=7`), the keyboard shortcuts, and the care already taken over honesty. That part is good.
