# JetBrains development note

**Tool:** JetBrains PyCharm 2026.3.0.2, build PY-263.7307.351  
**Operation:** Built-in Inspect Code engine via the command-line inspector, using the Project Default profile on the game source.

The original inspector reported **Exception used for local control-flow** (inspection ID `ExceptionCaughtLocallyJS`) at line 21 of the previous `relay.js`. That branch exposed a failure in the leaderboard loader: an invalid saved board disabled writes just as if storage were blocked. An automated Edge regression reproduced the stale board after a completed round.

The fix separates a malformed record from blocked storage. The game keeps a malformed record untouched until a new round completes, then attempts to save a new board. If the browser rejects storage access, the tab still keeps its temporary scores. The same PyCharm inspection completed after the fix and no longer reported the target warning. Two unrelated CSS diagnostics were outside the change scope.

The Windows Edge regression then checked malformed JSON, a wrong board structure, preservation of valid data, blocked reads, and rejected writes. Each scenario passed under a shortened test clock. The released game uses a 60-second round.

[Original diagnostic XML](evidence/inspect-before-leaderboard.xml) uses the project-relative path emitted by the inspection engine.
