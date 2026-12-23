# Signal Weave
A short branching puzzle. Route the first packet to A or B and match both target sequences in order. When both receivers match, look ahead: choosing the wrong legal route can fail several sends later.

## Run
From this directory run `python3 -m http.server 8000 --bind 127.0.0.1`, then open `http://127.0.0.1:8000` in a modern browser. No bundler, installation, CDN, accounts or network services are required. The app needs HTTP rather than opening index.html from disk because it uses ES modules.

Use Tab and Enter on the controls, or A/B to send, Z to undo and R to restart while focus is inside the desk. A jam preserves the pending packet. Send history shows actual sends, including positions where both receivers matched. It does not reveal the solution.

## Package contents
Signal-Weave-playable.zip contains only the four runtime files (index.html, style.css, engine.mjs and ui.mjs) and this README. The Run instructions above work from the unpacked playable ZIP. The verification commands and document links below apply only to the full source repository reconstructed from Signal-Weave-private.bundle, which preserves the original three December 9 development commits and the verification evidence. A runnable local archive is not proof of public guest access or a filed entry.

## Verify
`node --test engine.test.mjs ui.test.mjs verification/current/actual.test.mjs verification/current/weave-oracle.test.cjs`
`node --test --experimental-test-coverage engine.test.mjs ui.test.mjs`

Requirements and original development plan: PRD.md and PLAN.md. Initial independent AI QA: verification/REVIEW.md. Latest browser checks, coverage and test rerun: verification/current/. Source chronology: actual Git commits. This project was developed by Codex AI development agents and evaluated on the implemented game by a separate Codex AI QA agent.

## Known limitations
Three pre-authored puzzles; no persistence or extra levels. Narrow-frame Chrome keyboard testing is not a physical-device or screen-reader certification. Prototype checks do not measure fun with human players. No public deployment or submitted entry is implied by this local package.
