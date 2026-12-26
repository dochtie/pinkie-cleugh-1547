# Build plan

Read `SIMULATION_BRIEF.md` first: it has the aim, the facts and the honesty rules. If anything here disagrees with it, the brief wins.

## Files you have
| File | What it is |
|---|---|
| `SIMULATION_BRIEF.md` | What to make and what is true |
| `BUILD_PLAN.md` | This: how to make it |
| `AUDIO.md`, `audio-manifest.json` | What each supplied recording is and how to use it |
| `battle-data.json` | Coast, River Esk, armies, and each group's position at 11 steps, with "known / guess / question" text |

## Using the data
- Positions are British National Grid metres `[east, north]`. On screen: `x = (east - west) × scale`, `y = (north_edge - north) × scale` (north is up).
- A block is `[east, north, compass heading in degrees, people]`. Draw it as a small rectangle sized by people and turned to its heading.
- `steps[i].groups[id].fled` counts people whose company has broken. Show them as scattering dots heading along the beach, towards Edinburgh (west) and towards Dalkeith (south-west); most go to Dalkeith.
- To animate, ease each block from its place in one step to its place in the next. Blocks keep their order within a group.
- The coast and river are rough, for a drawn map. They are not survey quality. Smooth them by hand-drawing style, not by adding detail you don't have.
- Positions are a reconstruction. Say so on screen.
- The `guess` text was written for a 3D film. Rewrite any mention of the film, lights or soldiers in streets to match what you actually show.

## Screen
- **Phone:** map on top (about 60%), words and buttons below. Nothing over the map but labels.
- **Wide screen:** map left, words right.
- Show only the labels that matter in that step.
- Camera: fit the whole area for steps 1–4, zoom to the bog and hill for 5–9, pull back for the chase and the ending.

## Look
- Warm paper, ink lines, muted blue (Scots) and red (English), one accent for guns and arrows.
- Scots as blocks of short strokes (pikes); English with a different shape.
- A readable serif for headings, a plain sans for body text. System fonts, so it works offline.
- A scale bar, a north arrow, and a simple clock for the time of day.

## Order of work
1. Draw the still map from the data. Check it looks like the coast.
2. Step through the 11 steps with no animation. Get the words right.
3. Attach the audio (`AUDIO.md`) to the steps. Then add movement, then the clash, gunfire and flight.
4. Add "How do we know?" panels.
5. Make the ending: lights, then today's places.
6. Test (below) and fix.

Show a working version after step 2. Before building all the movement, show **one finished-looking moment** (the hedgehog) as a sample of the art style and get a yes.

After step 5, spend a whole pass on beauty alone: screenshot every step, and ask of each one "would I hang this on a wall?". Improve the weakest three, and repeat.

## Tests
- 390 × 844 and 1440 × 900: no overlap, no sideways scrolling, text readable.
- Forwards, backwards and jumping all give the same picture for the same step.
- Keyboard only works. Motion-off shows stills.
- Every voice line plays at its step, with its caption; mute works.
- No requests to other sites; no console errors.
- Read every sentence against the brief.
- Try it on a real phone before calling it done.

## Optional extras, only if the basics are excellent
- Tap a group to hear who they were (`groups[id].about`).
- A "then and now" slider over the map.
- A short quiz made from the discussion questions.
