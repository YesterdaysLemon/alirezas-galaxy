# Middle Management

[Play the mill](https://alirezaafshan.com/middle-management/index.html) · [Read The missing factory](https://alirezaafshan.com/middle-management/the-missing-factory.html) · [Browse the papers](https://alirezaafshan.com/middle-management/archive.html)

The whole edition lives in `public/middle-management/`. It runs as static files with no build step, API key or model calls. Keep the directory together. To preview locally, run these commands from the repository root and open <http://localhost:8000/middle-management/index.html>.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

## Reproduce the field note

```sh
node docs/middle-management/tests.cjs
node docs/middle-management/replay.cjs | cmp - public/middle-management/results.csv
```

The second command prints nothing on a byte-for-byte match. The scripts use only Node’s standard library. The [casting note](casting.txt) records the initial prediction. The game’s **Cast & results** panel shows the role instructions, the orders and the memos.

Tape 105 contains the four original performances. Basil and Moss chose the same orders. Tapes 106 through 361 replay those fixed orders under each register policy, giving 4,096 additional rows. We selected tape 278 after seeing the outcomes. Open [the replay](https://alirezaafshan.com/middle-management/index.html#factory) to inspect that reversal. To replace a script, edit a copy of `cast.js` and give the new run its own results file.
