# talk-collab-experiment

Live collaborative-recall demo for a talk. Static site, no backend, nothing is stored or sent anywhere.

**Launcher:** https://ggreeley.github.io/talk-collab-experiment/

- `index.html` presenter launcher. Choose **Categorized list** or **DRM lists** once, and the Encoding and Participant links update to carry that choice (`?set=drm` is appended for DRM), so the encoding slideshow, the QR-code URL it prints, and the phone experiment all use the same word set. From here you open Encoding, Summary, or the participant page (for testing on your own phone) in separate tabs or windows. The Summary link needs no setting.
- `encoding/` projector page so no word slides are needed: instructions -> 3-2-1 -> 30 words (3 s each, 0.8 s fixation) -> "Now recall" screen with QR code. Keys: Space/click begin, R restart, F fullscreen. Categorized list: random order with no two same-category words adjacent (`?shuffle=0` = fixed round-robin). DRM: blocked by list, list order shuffled, strength order kept within a list. Words display in sans serif. URL options `?set=drm`, `wd`/`fx`/`cd` (ms) for timing. The final screen shows `encoding/qr-experiment.png` (points to `.../experiment/`); for DRM it looks for `encoding/qr-experiment-drm.png` (should point to `.../experiment/?set=drm`) and shows a placeholder until that file exists. The participant URL is printed under it.
- `experiment/` phone page. Each phone flips a coin (sticky for the browser session via sessionStorage: a refresh keeps it, a fresh QR scan or new tab re-rolls): **solo** or **with simulated partner**. 120 s chat-style recall; scored client-side; report at the end for people to read out.
- `summary/` presenter page. Type each announced count into the matching column; descriptives, Welch t-test, Cohen's d, and a dot plot / histogram update live. Inline SVG, no CDN, works offline.
- `words.js` the only place word lists live (`cat` = 5 categories x 6; `drm` = 5 lists x 6, lures not studied). **Verify the DRM associates against Stadler et al. (1999) before the talk.**
- `tests/` `node tests/scoring.test.js && node tests/stats.test.js`

## URL parameters (experiment)
| param | effect |
|---|---|
| `set=drm` | use the DRM list (default `cat`) |
| `cond=solo` / `cond=partner` | force a condition (testing) |
| `t=20` | recall seconds (default 120) |
| `lure=1` | DRM only: partner "recalls" one critical lure |
| `reset=1` | clear the sticky condition and saved result on this phone |

The QR code should point at `.../experiment/` (plus `?set=drm` if using DRM). To re-roll while testing, scan again in a new tab or add `?reset=1`.

## Simulated partner behavior
About 9-12 words (front-loaded, never a word you already have); 2-3 "hesitations" (typing bubble that vanishes, no message); one low-confidence message at ~50-75% of the recall time ("anything else?" or a non-list word + "?", from `suggestions` in `words.js`); any submission ending in "?" gets "yes!" (always, even for non-list words: an agreeable partner). The saved result also records `suggestedWord` and `adoptedSuggestion` (participant later typed the partner's suggested non-list word; data only, not shown on the report). Admin posts "20 seconds left!" in both conditions.

## Scoring rules
Lowercase/trim; trailing punctuation (e.g. "robin?") is stripped; plurals credited; one-letter typo credited only when both words are 5+ letters and unambiguous. Any duplicate submission is a repeat; words the partner already said earn no credit; non-list words are "other"; DRM critical lures are tallied separately and never count as correct. Partner never says a word the participant already got.
