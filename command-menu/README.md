# Command Menu

A dependency-free, keyboard-first command menu demo.

## Live demo

After GitHub Pages publishes this folder: https://siddhant034.github.io/command-menu/

## Features

- Open with the button or Ctrl/⌘ K
- Search titles, descriptions, groups, and keywords
- Grouped command results
- Arrow Up/Down, Home/End, Enter, and Escape
- Focus moves to search on open and returns to the previous element on close
- Tab and Shift+Tab stay within the open dialog
- Empty search state, selected-option announcement, focus-visible styles
- Click outside to dismiss

## Automated browser smoke test

A Chromium smoke test covers opening and focus, searching and executing a command, focus restoration, the empty state, Escape, and backdrop dismissal. It runs in GitHub Actions when files in this folder change.

The workflow installs Playwright in the runner and serves the portfolio locally; no package dependencies are added to the portfolio itself.

## Run locally

From the repository root, install Playwright temporarily and serve the site:

```sh
npm install --no-save playwright
npx playwright install chromium
python3 -m http.server 4173
```

In another terminal:

```sh
node command-menu/smoke-test.mjs
```

## Manual smoke checklist

1. Open with button and verify search receives focus.
2. Open with Ctrl K and Meta K.
3. Filter commands; confirm groups update and empty state appears.
4. Navigate with arrows/Home/End; Enter executes the highlighted command.
5. Escape and outside click close; focus returns to the invoking control.
6. Use keyboard only and verify focus outline.

This is a focused interaction demo, not a framework-specific npm package yet.