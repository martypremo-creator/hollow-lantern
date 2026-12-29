# Hollow Lantern

A first-person folk-horror incremental game. Walk the moor, gather what glints, feed the great fire, and be home before the dark.

**Play:** https://martypremo-creator.github.io/hollow-lantern/ (a computer with a keyboard and mouse; Chrome or Edge works best)

**Playtest:** press **N** while you play to write a note, and **SEND PLAYTEST** in the ESC menu when you are done. It opens a GitHub issue that is already filled in with your notes, what happened in the game and your save. Press Create to send it. It is public, and it needs a GitHub account; without one, press Copy the report and send that to whoever asked you to test.

| File | What it holds |
| --- | --- |
| `index.html` | The whole game |
| `sky.jpg`, `moon.png` | The night sky and the moon |
| `version.json` | The newest version. An open page compares it with its own and offers the new one |
| `tests/smoke.mjs` | The automatic playtest: does each important thing once and fails on any error |
| `tests/pace.mjs` | The pacing bot: how many minutes each step of the fire takes |
| `CLAUDE.md` | Rules for whoever changes the game |

`npm install`, then `npm run play`, `npm run smoke` or `npm run pace`. Every push runs both tests.

Every version from v6 on is one commit in the history. Three.js is loaded from jsDelivr (MIT license).
