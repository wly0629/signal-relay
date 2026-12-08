# Signal Relay

A one-minute reaction game for a shared event station. Route circles left and diamonds right before the cues expire. Correct routes score 100 points. At the end, press Enter to hand the station to the next player.

## Run locally

Open `docs/index.html` in a current browser. For consistent browser storage, use a local HTTP address instead. From the repository root, run:

```text
python -I -B -m http.server 8427 --bind 127.0.0.1 --directory docs
```

Then open [the local game](http://127.0.0.1:8427/). The game has no runtime dependencies, accounts, external assets, or network services. On-screen pads work alongside the keyboard controls.

## Booth leaderboard

The five best runs stay in the browser. A damaged board is reported and replaced at the end of a completed round. If the browser prevents saving, the board stays available in the current tab.

## Deploy

The `docs/` folder is the complete static site. For GitHub Pages, select a branch and the `/docs` folder under **Settings → Pages → Deploy from a branch**. A different static host can serve the contents of `docs/` directly, with `index.html` at its root. No build step is required.

See [the JetBrains development note](JETBRAINS-EVIDENCE.md) for the inspection and regression evidence.
