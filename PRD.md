# Signal Weave: product requirements
Written after the first prototype; the Git history records when requirements and work actually landed.

**Player problem.** A locally valid routing choice can still block a later packet. Let a puzzle player learn to spot that distinction by playing, not reading a tutorial.

**Player goal.** Split one fixed incoming stream into two ordered target messages. A send takes only the current packet. Complete both targets to win. A receiver mismatch jams without consuming the packet; Undo can reverse the jam or a previous successful send. A factual trail distinguishes branches without revealing which choice wins.

**Acceptance.** Give the objective before the first route buttons. At a 320×600 browser viewport, show both route actions, their next symbols, the response and Undo without horizontal scrolling. Packet names carry the same information as the shape and color. Three puzzles must have a unique solution and later rooms must contain delayed traps. Buttons and in-desk shortcuts must operate by keyboard. Reset and Undo must leave coherent visible state. Respect reduced motion. The production build is static, dependency-free, no-login, and uses no external asset request.

**Boundaries.** No scoring, time pressure, multiplayer, telemetry, purchases, or solution recommendations. Do not claim user-study findings or novelty across all puzzle games.
