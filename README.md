# Plushie Quest

A kawaii platform game: a girl in a red polka-dot shower cap catches cute things, wins plushies and watches out
for the mussels. Five levels, twenty plushies and a plushie room. It is one web page with no build step for the site.

## What is here

- `index.html`: the whole game.
- `manifest.webmanifest`: the name, icon and colours used by "Add to Home Screen".
- `sw.js`: keeps a copy of the game, so the installed app also opens without internet.
- `icons/`: the app icons.
- `source/`: the same game split into readable files. `source/build.sh` joins them into `index.html` again.

## Put it online with GitHub Pages

1. Create a public repository on GitHub, for example `plushie-quest`, and upload everything in this folder.
2. In the repository: Settings, Pages, Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save.
3. A minute later the game is at `https://YOUR-USER.github.io/plushie-quest/`.

## Install it on a phone or tablet

- iPhone or iPad: open the link in Safari, then Share, Add to Home Screen.
- Android: open the link in Chrome, then the menu, Install app (or Add to Home screen).

The app fills the whole screen and always plays sideways: held upright, it shows the game turned, so turn the phone
(iPhones do not let a web app turn the screen by itself). It works offline after the first time. Progress is saved on
each device. On an iPhone the game plays sound even with the silent switch on: Music and Sounds are in the pause menu.

## Update it

Replace the changed files in the repository (usually only `index.html`). Phones get the new version the next time
the app is opened with internet.

## Controls

- Keyboard: arrows or A and D to move, Space or Up to jump, Down to drop through boards, P to pause, M for music.
- Phones and tablets: buttons at the bottom, shown while playing. On a board a down button appears: hold it to drop
  through. "Tilt to run" (title screen or pause menu): tilt the phone to run, tap anywhere to jump. iPhones and iPads
  ask for permission to use motion.
