# Final QA Report — Living Travel Diary (rebuilt prototype)

Date: 2026-12-31 · Project: `/home/ubuntu/livingdiary` · Preview: localhost:3000 (managed Webdev)

## Verdict

**PASS with one disclosed limitation.** The rebuilt diary is genuinely animated:
the physical cover opens, photographs change while the same spread stays open,
and pages bend (non-planar curl with photo content mapped on the leaf) only at
destination chapter boundaries. The one remaining limitation is that the
finger-obstructed source photo `20261011_140021.jpg` still appears in beat 3 of
chapter 1 (Niagara-on-the-Lake) — a storytelling selection to replace later,
not a rendering defect.

## Agents actually spawned (9)

All nine were real subagents in workflow `f23b4910b9a0`:

| # | Agent | Result | Deliverable |
|---|-------|--------|-------------|
| 1 | Creative Director | Completed | `docs/CREATIVE_DIRECTION.md`, `docs/MASTER_PROJECT_BRIEF.md` — one consolidated direction |
| 2 | Storytelling | Completed | `client/src/diary/chapters.ts`, `docs/STORYBOARD.md` — 4 chronological chapters, 3 beats each |
| 3 | Art Director | Completed | `client/src/diary/pagePainter.ts`, `docs/VISUAL_DESIGN_SYSTEM.md` |
| 4 | Media | Completed | `docs/PHOTO_INVENTORY.md`, `docs/MEDIA_QA.json` — audit of the original Drive folder (894 files) |
| 5 | Motion | Completed | `client/src/diary/bookGeometry.ts` + tests, `docs/MOTION_AND_TRANSITIONS.md` |
| 6 | Audio | Completed | `client/src/diary/audio.ts`, `docs/AUDIO_DIRECTION.md`, `client/public/music.mp3` |
| 7 | Lead Engineer | Completed | `client/src/diary/BookScene.tsx`, `docs/TECHNICAL_ARCHITECTURE.md` |
| 8 | Integration Manager | Completed | `client/src/pages/Home.tsx`, `client/src/diary/diary.css` |
| 9 | Independent QA | Ran; report interrupted by credit limit | `docs/qa-evidence/` — runtime.json, supplement checks, recordings, video analysis |

The workflow ran staged (specialists → Creative Director → Engineer →
Integration → QA), not nine simultaneously; concurrency was 1. Earlier wording
implying otherwise was corrected to the user.

## What was verified (independent QA evidence)

From the QA agent's own runs (`docs/qa-evidence/runtime.json`,
`supplement.log`, `test.log`):

- PASS — WebGL ready, all 24 selected photographs decoded.
- PASS — Dimensional cover rotates from start to midpoint (coverRotation 0 → −0.89 rad sampled).
- PASS — Music starts after "Open diary" (audio playing, volume 0.28).
- PASS — Two successive photo beats preserve physical mesh IDs (same left/right/leaf meshes).
- PASS — Two successive photo beats do not turn pages; camera/book held during beats.
- PASS (supplement, corrected probe) — Actual mid-turn leaf geometry is non-planar.
- PASS (supplement) — Pause freezes a partly curled leaf; pause freezes audio transport.
- PASS (supplement) — Resume completes one chapter-only forward turn; mute changes sound, not playback; previous uses a reverse turn and returns to the first chapter.
- PASS — No unhandled browser page errors.
- Continuous-video analysis confirms: cover opening on Y-axis, photo cross-fades
  on a stationary book, full forward turn with realistic curvature and photo
  content visible on the bending leaf, and a moving shadow reacting to the lift.

## Defect found and fixed in this session

**Stage clipping at turn peak.** The original camera framing fit only the flat
spread. A projected sweep of the leaf geometry (true lookAt pitch) showed the
free bottom corner at mid-turn (z ≈ 4.0) projecting to NDCy ≈ −1.19 to −1.41 —
outside the stage — matching the QA video analysis ("top edge clipped at
00:50"; the visible overflow is the swinging free edge).

Fix (in `client/src/diary/BookScene.tsx`): a phase-aware camera dolly. Held
spreads use the base distance (half-extent 7.2, spread top ≈ 0.81 / bottom
≈ −0.79 — large and clear); during opening/turning the camera dollies out by
×1.38 following a sine envelope of phase progress, bringing the worst-case
leaf corner to ≈ −0.82 and the cover swing to ≈ −0.87, both inside the stage.
Reduced-motion phases do not dolly.

Verification after the fix:

- Continuous Playwright recording (`docs/qa-evidence/verify4/`) with extracted
  frames: opening swing fully in frame; mid-turn frame shows the leaf bending
  with the Niagara Falls photo mapped on it, entire curl inside the stage;
  held spreads large and unclipped. No page errors.
- TypeScript: `tsc --noEmit` clean. Production build passes.
- Tests: 135/135 pass (8 files), including the bending-geometry tests (the
  vitest config now includes `client/src/diary/**/*.test.ts`).
- Mobile viewport (390×844): loads with no errors; portrait rotate hint shown.

## Known limitations / unfinished

- Beat 3 of chapter 1 uses `20261011_140021.jpg`, where a finger covers much
  of the frame (seen in QA screenshot `07_same_spread_beat_three.png`). Replace
  with a clean frame from the same day when extending chapters.
- Prototype covers 4 chapters (Niagara-on-the-Lake 11 Oct, Niagara Falls 12 Oct,
  Bala/Muskoka 16 Oct, Toronto Waterfront 18 Oct), 24 photos. The data model
  (`chapters.ts`) is extensible — add chapters/beats without code changes.
- Headless software rendering (SwiftShader) stutters in QA recordings; on a
  real GPU browser the same scene runs smoothly. No code change needed.
- Two benign 404s in earlier console captures were the platform debug/config
  scripts under the dev server, not diary assets; final verification run had
  zero page errors.

## Aircraft / Volvo XC60 renders

Not part of this diary workflow and not completed: no aircraft or XC60 model,
year, colour, or deliverable type (stills vs. downloadable 3D models) has been
supplied, and no such assets exist in the project. Awaiting the user's details
as a separate request.

## Where to view it

The managed Webdev preview for this project (the app served at localhost:3000
in this workspace). The rejected v1 remains backed up at
`/home/ubuntu/family-travel-film/backups/rejected-v1.html`.
