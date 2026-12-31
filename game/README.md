# Day One. A Hangar Five game

Level one of a game made from the Hangar Five lessons. It is day one at an aircraft hangar. A job comes up, you look it up on your phone in the real lesson, and then you do it with your own hands on the aircraft.

Designed by Jarret A. Orcutt, instructional designer. The license is in `LICENSE` in the main folder. This is practice. It is not a certificate and not a license.

## Play it

Serve the main folder of this repository, not only `game/`, because the game uses the engine in `rig/` and the lessons in `lessons/` and `course/`.

```bash
python -m http.server 8000
```

Open `http://127.0.0.1:8000/game/index.html`. After the first visit it works without internet.

`game/for-reviewers.html` shows every word, every picture and every choice on one page.

## What is where

| File | What it does |
|---|---|
| `js/words.js` | The whole level: words, choices, order. Start here to change the story |
| `js/play.js` | Plays the level beat after beat, saves the place, title and menu |
| `js/hangar.js` | The hangar, the aircraft and the lead mechanic |
| `js/stage.js` | Opens and closes the 3D picture, walking and close work |
| `js/work.js` | The hands-on tasks |
| `js/phone.js`, `lesson.html`, `js/lesson.js`, `js/in-phone.js` | The phone and the real lesson inside it |
| `js/save.js` | Progress on this device, and the button that erases it |
| `js/before.js`, `js/old-css.js`, `old/` | What an old browser needs |
| `sw.js`, `files.js` | Keeps the game on the device |

## After a change

The site has no build step, and the game runs from these files as they are. Two small tools write lists and copies. Run them after a change to the game, the engine or one of the three lessons:

```bash
node game/tools/lower.mjs
```

```bash
node game/tools/files.mjs
```

The first writes `old/`, copies of the engine and the lessons for a browser that cannot read today's JavaScript. It needs TypeScript on your computer. The second writes the list of files for offline use.

## Test it

```bash
python tests/game.py http://127.0.0.1:8000/
```

Add `?rigq=-1` to the address for the simple picture, `?old` for the old copies, `?no3d` for the page without 3D.
