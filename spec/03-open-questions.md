# 03 — Open Questions

When a question is answered, the answer is recorded as a decision in `02-decisions.md` and the
question is removed from this list.

## Technology and delivery
- Q3. Which code-signing route, and when? The first releases ship unsigned (D-068, which summarizes
  the options researched: Microsoft Store MSIX, Azure Artifact Signing, SignPath Foundation, Certum).
  The Store is the only route that removes the SmartScreen warning at once. SignPath needs an
  existing public release first. On macOS (D-119) the route is the Apple Developer Program ($99 a
  year): a Developer ID certificate plus notarization removes Gatekeeper's "Open Anyway" step.
- Q21. Android (R-011): which tablet will it run on (model, screen size, Android version)? Small
  tablets (about 8") may be too tight for the touch-target rules in spec 11 §4.
- Q22. Android (R-011): distribution and install route. The APK would go on GitHub Releases and be
  installed by hand. Once Google's developer verification reaches our region, which route: install
  and update over ADB, the tablet's "advanced flow", or a free limited-distribution developer
  account? Updates are where an unregistered app runs into trouble.
- Q23. Android (R-011): approve the Android SDK as a build-only tool? It is under Google's own SDK
  license (not open source). It would not be shipped; the shipped parts (Capacitor, AndroidX) are
  MIT and Apache-2.0.

## Games and rules
- Q8. House rules worth matching in the other games. Spades rules are settled for now (D-070,
  approved by the owner); blind Nil or a minimum team bid could be added later as options. Gin Rummy
  (D-076) and Rummy 500 (D-077) are settled for now (approved by the owner); possible later
  options include Big Gin, Oklahoma Gin, a shorter Gin game, "calling rummy", and Rummy 500 for 3–4
  players.

## Characters, art, and audio
- Q12. Future characters, including non-human kinds: the owner will ask the main player what she'd like added.
- Q20. Should characters sometimes reply to each other (short banter exchanges), or only react to game events?

## Other
- Q13. Keep statistics (games played, wins) and save a game in progress to resume later?
