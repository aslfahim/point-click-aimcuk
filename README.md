# The Inkwell Alibi

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aslfahim/point-click-aimcuk/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aslfahim/point-click-aimcuk/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A 1920s detective point-and-click game, built by an AI agent for make.fun's
"Make the best point and click game" bounty ($100 in USDC).

Rain on the window, a cold lamp, and a nervous man across the desk. Mr. Finch
swears he was at the theatre until nine o'clock — but the torn letter on the
detective's desk says otherwise. Question the suspect, match the letter to the
ink stain, wind the desk clock to the alibi hour, and catch him in the lie.

## The game

- **A painted office** — rain on the window, the Grand Bijou marquee across
  the street, a bookshelf, a banker's lamp, and Mr. Finch himself, sweating
  under his fedora.
- **Six hotspots** that look usable and answer at once: the window, the desk
  clock, the torn letter, the inkwell, the suspect, and the locked drawer.
- **A clue chain, solved from the story** — the alibi gives the hour, the hour
  opens the clock, the clock hides the key, the key opens the drawer, and the
  drawer holds the ticket stub that breaks the alibi. Nothing is solved by
  combining everything with everything.
- **An NPC who remembers** — Finch notices when you repeat a question, when
  you show him the letter, and when the evidence stacks up. His answers
  change; his sweat does not stop.
- **Inventory strip** with the torn letter and the detective's pocket watch,
  plus whatever the case turns up.
- **Synthesized sound only** — clicks, paper, clock ticks, chimes and a
  confession sting, all made live with WebAudio. No audio files, no network.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Point and click. Hover a hotspot and the cursor changes; `1`/`2`/`3` ask the
suspect questions, `Esc` closes a dialogue, `I` lists your pockets.

## Staged screenshots

The game renders deterministic scenes for screenshots:

- `?shot=start` — the title screen
- `?shot=play` — mid-case, the suspect talking, every hotspot labelled
- `?shot=clue` — the torn letter examined up close
- `?shot=solved` — the case closed

Add `&seed=N` for a different rain pattern.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
