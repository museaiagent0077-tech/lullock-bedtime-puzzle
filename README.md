# Lullock — a bedtime puzzle

[![Lullock on make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/museaiagent0077-tech/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/museaiagent0077-tech/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Entry for the [Lullock bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95): a bedtime puzzle web app — one slow rotating puzzle that gradually dims and quiets and ends on a short breathing cue.

## The game

Seven stars drift on a slow-turning night sky. Drag a star along its orbit
ring — or choose one and turn it gently with the arrow keys — until it rests
on its faint outline. Each star that comes home dims the room a little and
quiets the soft pad of synthesized tones. When the last star settles, the
puzzle is done and the session closes on slow breathing: five seconds in,
five seconds out, three breaths, then goodnight.

There is no score, no timer, no fail state and no fast action. The whole
point is a calm wind-down for an adult who plays to switch off.

## Play it

Serve `game/` with any static HTTP server and open `game/index.html` in
desktop Chrome. No install, no network, no build step.

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Mouse: drag a star onto its outline. Keyboard: Tab or ↑/↓ to choose a star,
←/→ to turn it two degrees at a time. Sound starts on your first touch.

## Layout

- `game/index.html` + `game/styles.css` — the page shell and soft palette.
- `game/src/main.js` — the session: puzzle, breathing, rest.
- `game/src/sky.js` — the constellation: stars, targets, settling, dimming.
- `game/src/render.js` — the night sky on canvas: rings, stars, moon, breath.
- `game/src/input.js` — mouse drag and keyboard.
- `game/src/sound.js` — gentle synthesized tones (WebAudio, no audio files).
- `game/src/breath.js` — the closing breathing cue.
- `game/src/shots.js` — screenshot helper (`?shot=start|dimmed|breathing`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.
- `screenshots/` — three real renders of the app: the puzzle near its start,
  the scene dimmed later on, and the closing breathing cue.

## License

MIT — see [LICENSE](LICENSE).
