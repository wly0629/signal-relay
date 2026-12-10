# Signal Relay

A one-minute reaction game for a shared event station. Route circles left and diamonds right before the cues expire. Correct routes score 100 points. At the end, press Enter to hand the station to the next player.

## Run locally

Open `index.html` from your checkout in a current browser. For consistent browser storage, use a local HTTP address instead. From the repository root, run:

```text
python -I -B -m http.server 8427 --bind 127.0.0.1 --directory .
```

Then open [the local game](http://127.0.0.1:8427/). The game has no runtime dependencies, accounts, external assets, or network services. On-screen pads work alongside the keyboard controls.

## Booth leaderboard

The five best runs stay in the browser. A damaged board is reported and replaced at the end of a completed round. If the browser prevents saving, the board stays available in the current tab.

## Deploy

[Play Signal Relay on GitHub Pages](https://wly0629.github.io/signal-relay/). The site is deployed from the root of `main`. To deploy it on another static host, serve the repository root with `index.html` as the entry point. No build step is required.

See [the JetBrains development note](JETBRAINS-EVIDENCE.md) for the inspection and regression evidence.
