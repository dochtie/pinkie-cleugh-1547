# Brief: the Battle of Pinkie Cleugh, as a simple simulation

Companion files: `BUILD_PLAN.md`, `AUDIO.md`, `audio-manifest.json` and `battle-data.json`.

## Your job
Explain the Battle of Pinkie Cleugh (10 September 1547) so beautifully and clearly that someone who has never heard of it will remember it. Build a **visually stunning** simulation that is technically simple: **flat and top-down**: a drawn map with blocks of soldiers that move, and short words beside it. No video and no 3D. It **does** have voice, music and sound: use the recordings supplied in `voice/`, `music/` and `sfx/` (see `AUDIO.md`), and no other audio.

**Audience:** children of about 11, and people who live near the battlefield. It must work on a phone first, then a laptop or classroom screen.

**What to hand over:** one HTML page with its audio folders, working offline. Plain HTML, CSS and JavaScript, using SVG or a 2D canvas.

## The standard: visually stunning
"Simple" means no 3D and no video. It does **not** mean plain. Someone should want to stop and look at any frame. Coloured rectangles on a blank background is a failure.

- **The map is a painting.** Aged paper grain, inked coastline with fine water lines, hand-hatched hills, a tinted river and bog, decorative title, compass and scale.
- **The armies are crowds.** Draw thousands of tiny strokes and dots on a canvas, not one box per company. Pikes bristle and lower, companies ripple as they march, horses surge, then break.
- **Light tells the time.** Dawn gold, grey smoke at midday, deep blue dusk. Move smoothly between them.
- **Big moments:** tents folding flat; the galley's shots arcing in; the pike hedgehog closing; arrows falling in sheets and drifting gun smoke; pikes left scattered as the army runs.
- **The ending:** the map darkens, the lights appear one by one over the music, hold in quiet, then today's roads, railway and streets draw themselves in over them.
- **Camera:** slow, deliberate pans and zooms that lead the eye. Never jerky.
- **Type:** large, elegant headings and Patten's words set like an old printed book.
- Keep it smooth on a phone: pre-draw the still map once, then animate only what moves.

## How it should feel
- An old hand-drawn map that comes to life. Calm, serious, never a game.
- One idea on screen at a time. At most two short sentences per step.
- Let the map do the explaining: shapes move, arrows draw themselves, the camera can gently zoom.
- Scots and English must differ by shape as well as colour.
- **The one moment to make unforgettable:** at the end, show one small light for each person who died, then fade in today's places (railway, A1, Wallyford) over them.
- Plain words. Explain any old word the first time.

## Controls
Next, back, play/pause, a timeline to jump between steps, and a "How do we know?" button on every step showing **what we know**, **what we are guessing**, and **a question to discuss**. Large tap targets, keyboard support, and a still version for people who turn off motion.

## The map
North is up. Positions are British National Grid metres (east, north). The sea (Firth of Forth) is along the north.

| Place | East, North | Note |
|---|---|---|
| River Esk bridge | 333994, 672471 | The river runs north to the sea |
| Inveresk church | 334405, 672038 | Just east of the Esk |
| Scottish camp | west of the Esk | Strong position |
| Bog and main clash | 336108, 671400 | About 29 m above sea level |
| Wallyford today | 336601, 671945 | |
| Fa'side Castle, on the hill | 337759, 670982 | About 131 m high, the key high ground |
| Prestonpans | 338649, 674479 | The English camp was nearby |
| English galley offshore | 335250, 674050 | Position is a guess |

Where each group of soldiers stood is a **guess**. Say so on screen.

## The armies
About 22,000 Scots and 18,000 English (Historic Environment Scotland gives 22,000–23,000 and 15,000–19,000).

**Scots:** Earl of Angus (front), Earl of Arran, the Regent (main body), Earl of Huntly (nearest the sea), Earl of Argyll with about 4,000 Highland archers, a few horsemen, a few light guns. Most lords left their horses and marched on foot. Pikes about 5 metres long.

**English:** Duke of Somerset (centre, and in command), Earl of Warwick (front), Lord Dacre (rear), Lord Grey's armoured cavalry, about 600 hackbut gunners on foot and 200 mounted (some Spanish), archers, 15 cannon, and 65 ships (35 ready to fight).

## The story, in order
| Step | About | What happens |
|---|---|---|
| 1. Dawn | 6 am | Ordinary fields by the sea. |
| 2. Why | | England wanted Mary, Queen of Scots (4) to marry King Edward VI (9). Scotland agreed in 1543, then rejected it. England attacked to force it: the "Rough Wooing". |
| 3. Two armies | 7 am | The camps, the fleet. |
| 4. Across the Esk | 8 am | The Scots had a river in front, a bog on one side, the sea on the other. Then they left it and advanced fast. **Nobody is certain why.** |
| 5. The galley | 9 am | An English ship's guns hit the Scots nearest the shore. The Highland archers would not come forward again. The army swung towards the hill. |
| 6. Race for the hill | 10 am | Both sides wanted Fa'side Hill. |
| 7. The hedgehog | 11.30 am | English cavalry charged **to stop the Scots, so the English foot soldiers could reach the hill first**. The front Scots knelt, pike ends braced on their feet. Horses stuck in a boggy ditch. The charge broke. The Scots nearly took the King of England's banner. |
| 8. The storm of shot | 12.30 pm | Gunfire from the front, arrows, cannon from the hill and the ships. The Scots could not answer it. |
| 9. "They fly!" | 1 pm | A move back looked like flight, then became it. They ran along the sands to Leith, towards Edinburgh, and mostly towards Dalkeith. The chase lasted nearly five hours. |
| 10. Black Saturday | evening | Very many Scots died. Some are buried at Inveresk. |
| 11. After | | Mary went to France and later married the French heir. England won the battle and lost what it came for. |
| 12. Today | | The railway and A1 cross the ground. There is a memorial beside Salter's Road. Children go to school here. |

## Words from someone who was there
William Patten travelled with the English army and published his account in 1548. Label these as his words. Spelling is modernised and a few words are left out.

- "The Scots hasted with so fast a pace, that it was thought … they were rather horsemen than footmen."
- "A general rumour and buzzing among the soldiers, not unlike the noise of the sea, being heard afar off." (English soldiers)
- "As easily shall a bare finger pierce through the skin of an angry hedgehog, as any encounter the front of their pikes."
- "The day darkened above head with smoke of shot."
- "They fly! They fly!"
- The dropped pikes lay "as rushes in a chamber" (rushes spread on a floor).

## Honesty rules (do not break these)
1. **Never invent** a fact, quote, name or number. If you are unsure, say "we do not know".
2. Patten was on the English side, and no Scottish soldier's account is used here. Say this.
3. **Deaths are unknown.** Patten claimed over 14,000 Scots; Historic Environment Scotland finds that hard to believe; estimates run from about 6,000 to 15,000 killed or hurt. If you show lights, pick a number, label it as a choice, and explain.
4. The exact battlefield location and every soldier's position are uncertain.
5. No blood or wounds. Fallen soldiers can fade or become lights.
6. Say that "English cannon needed time to get up the hill" is **not** why the cavalry charged. A few guns were already near the top.

## Sources to credit
- William Patten, *The Expedition into Scotland* (1548), Text Creation Partnership, A09164.
- Historic Environment Scotland, Inventory of Historic Battlefields, BTL15: https://portal.historicenvironment.scot/designation/BTL15
- Wikipedia, "Battle of Pinkie", for modern estimates.

Check these sources before adding anything not written here.

## Before you say it is finished
- Open it at 390 px wide and at full screen. Nothing overlaps or runs off the side.
- Go through every step forwards, backwards and by jumping.
- Check every number and quote against this brief.
- Ask: would a child be able to tell someone at home what happened, and why it matters?
