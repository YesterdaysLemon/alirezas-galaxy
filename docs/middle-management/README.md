# Middle Management

[Play the mill](https://alirezaafshan.com/middle-management/index.html?ed=2) · [Read The missing factory](https://alirezaafshan.com/middle-management/the-missing-factory.html?ed=2) · [Browse the papers](https://alirezaafshan.com/middle-management/archive.html?ed=2)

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

Tape 105 contains the four original performances. Basil and Moss chose the same orders. Tapes 106 through 361 replay those fixed orders under each register policy, giving 4,096 additional rows. We selected tape 278 after seeing the outcomes. Open [the replay](https://alirezaafshan.com/middle-management/index.html?ed=2#factory) to inspect that reversal. To replace a script, edit a copy of `cast.js` and give the new run its own results file.

## Who should understudy Basil?

Run `python3 docs/middle-management/coverage.py` from the repository root. The script reads the published CSV, checks the replay keys and the 140-widget threshold, and prints the tapes each script adds to Basil’s successes. Each tape counts once within a register policy. Tape 105 and the second casting are excluded.

This is a retrospective comparison. A selector with perfect foresight could meet quota on 209 of 256 tapes without a register, compared with 207 for Basil alone. The comparison gives an upper bound for choosing one of these four scripts before the shift. It measures overlap in fulfilled contracts. [Lennart Meincke’s preprint](https://doi.org/10.2139/ssrn.7829959) measures overlap in product ideas.

## The second casting

Four new directors played Basil on tape 105. Read the [brief and prediction](second-casting.txt), then run the [eight replays](second.cjs). The full responses are preserved in submission order. This is a separate exercise with no new rows in the first CSV.

```sh
node docs/middle-management/second.cjs
node docs/middle-management/clove.cjs
```

[Stage the second casting](https://alirezaafshan.com/middle-management/index.html?ed=2#second) to run either register policy on the orders from any seat. The second command checks the rosters, edited orders and interruption in *Software Lidocaine*. The game uses the same engine as the first edition.

## Assemble the subdomain edition

Start at the repository root. Python 3 and Node suffice. Supply the existing IEMS instrument site's clean **public build output**, with its original index.html and static assets. Keep the two source trees and the new output directory separate. The assembler refuses an existing output, symlinks in the instrument bundle or a conflicting filename. It does no deployment.

```sh
python3 docs/middle-management/stage.py --original ../iems-original-dist --out ../iems-candidate
python3 -m http.server 8124 --bind 127.0.0.1 --directory ../iems-candidate
```

In another terminal at the repository root, run the following checks as well as the replays above.

```sh
python3 docs/middle-management/smoke.py http://127.0.0.1:8124/ --with-instruments
```

The candidate serves the publications at the root. The game moves to `middle-management.html`. The old app keeps its assets and gets a sibling entry at `instruments.html`. Bookmarks beginning with `/#/` open the original instruments. In a browser, follow the original TR-01, ES-02, WP-03, ART-04 and changelog bookmarks, refresh each, and try their controls. Check the plate from its article, glossary, dark theme, field note, both game replays, CSV and share images. Verify at phone and desktop widths.

Publish only the assembled candidate using the existing IEMS release process, retaining the previous release for rollback. Repeat the checks on the actual host.

```sh
python3 docs/middle-management/smoke.py https://iems.alirezaafshan.com/ --with-instruments
```

To test a standalone reader without the instrument build, use `--preview` in place of `--original ../iems-original-dist` and omit `--with-instruments` from the local smoke test. That preview points back to the original host. Keep it local.
