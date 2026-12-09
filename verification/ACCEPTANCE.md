# Signal Weave — independent acceptance
Official source: https://pwr.build/challenge/rules, Season 1 rules version s1-2026-11-25.

## Gameplay and originality (70% of panel score)
1. Reproduce a tempting valid move whose immediate sequence/interleaving remains legal but cannot solve the level under the remaining moves/signals. Contrast with at least one winning alternate sequence. Use an independent transition/sequence oracle when the interface permits, not merely the creator's tests.
2. From the near-failure state, undo and resume; verify the restored state includes every mutable input, output, progression and terminal flag. Restart always restores a fresh level. From a solved state, undo/restart must remove the stale solved state and any announcement; solve again to confirm valid re-entry. Refuse empty or out-of-bounds actions without corrupting state.
3. What makes the puzzle distinct from simple alternation or sorting? Inspect whether actual shipped levels force lookahead or teach it. Don't claim uniqueness or judge preference from source inspection alone.

## Clarity, keyboard and accessible result (20% presentation)
4. First instructions name the objective, key controls, and what a legal action does. Match the stated keys to accessible button labels and actual keyboard handlers; don't hijack typing controls, don't require color to distinguish lanes, and expose plain text status/progress. Look for reachable, visible focus and reduced-motion support. Separate source/model evidence from real browser or assistive-technology observations.
5. After the first meaningful action, a reviewer should be able to identify which symbol was added, what remains actionable, and how to undo. A visible success is an actionable completion (not merely a color change). At 320 CSS px the interaction should not require horizontal scrolling; source-only review cannot independently prove this.

## Technical execution and required evidence
6. Run and record actual implementation tests, plus reviewer-owned adversarial cases. Check packaging and known limitations. 7 independent review only: don't edit production code, copy private chats or credentials, publish, submit, sign in, vote or contact others.
7. Filing requires one public GitHub repo with meaningful commit history, source, PRD, plan, automated tests and coverage, independent actual review, playable release, instructions and limitations. Name distinct implementation and review agent roles truthfully. Record exactly what actually exists; a private folder, race-free plan, or test filter output is not outbound proof.
