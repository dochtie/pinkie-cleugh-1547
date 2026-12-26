# Audio: use these recordings, and only these

All the sound is **in this folder**: 25 spoken lines in `voice/`, 5 pieces of music in `music/` and 13 effects in `sfx/`. `audio-manifest.json` says what each one is. Nothing needs downloading.

**Do not generate, synthesise or add any other sound**, including browser speech. If a file is missing or will not play, say which and carry on without it.

## Use it in the simulation
- Put the audio in folders beside the page (`voice/`, `music/`, `sfx/`), or embed it if you must deliver one file.
- Sound starts only after the person presses play. Give a mute button.
- Each voice line has a `step`. Play that step's lines in manifest order, and move on when they finish.
- Show each line's `text` as a caption while it plays.
- Keep music well under the voice (about 20 dB quieter), and effects under it too.
- Before the `n13` line, show "English horsemen charge" on the map.
