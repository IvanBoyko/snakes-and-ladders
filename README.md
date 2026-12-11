# Snakes & Ladders v1.8

A dependency-free, mobile-friendly browser board game for two to four local players or one player against the computer. Compact 64-square (8 × 8) board, five diagonally placed snakes and five diagonally placed ladders randomly regenerated on each new game, a six-faced 3D bouncing and tumbling die (with reduced-motion support) and animated pieces, exact roll to win. No extra turn for six. All pieces start visibly on square 1. Player 1 takes the first turn, and the first roll is counted from square 1. A two-step setup selects player count, names and emoji avatars. Six original Web Audio sound effects accompany dice, steps, ladders, snakes, victory and new games. Browser speech synthesis announces the current player at the start of each turn and repeats the announcement before a roll if needed. Cyrillic names use Russian, other names use English; installed local voices are preferred. Unsupported speech or delayed speech falls back to ordinary gameplay. Sound and voice can be muted using the header button and the preference is saved locally. Audio is unlocked by user interaction and is optional on unsupported devices. Preferences are stored locally in the browser; no network, accounts or tracking required.

## Run locally
Open `dist/index.html` in a browser or run `python3 -m http.server 8000 --directory dist`.

## Deployment
Connect this GitHub repository to a Netlify site in the Kathelix team. Set production branch to `main`. No build command; publish directory `dist` is configured in `netlify.toml`. Commits to main trigger automatic deployments.

## Tests
Run `node test.cjs` to check board coordinates and move rules.
