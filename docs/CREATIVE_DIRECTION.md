# Creative direction — the living family photobook

**Creative authority:** Agent 1 · Executive Creative Director. **Decision:** build the original-photo linen photobook described below. Proceed directly to engineering; there is no new approval card or proposal round. **Runtime review status:** pending independent integrated-film QA.

## One film, one physical book

A flax-linen hardcover with a warm leather binding opens onto ivory photographic pages under natural side light. Both pages carry large original family photographs. During a destination, the book stays open and still while its photographs gently dissolve and move inside their full-frame mounts. A photographed sheet bends across the spine only when the destination changes.

The feeling comes from the family's real photographs and the time allowed to see them. There is no invented memory, relationship label, narration, travel essay or checklist caption. A short destination and verified date are enough. Original colours remain intact; paper warmth must not become a sepia filter on the people.

The cover may say “Family travel diary” in small lettering. It is a dimensional object with visible thickness, a hinge and restrained material detail. It must never resemble an introductory text slide. No maps, flight paths, stickers, tape, globes, stock scenery or generated faces enter the film.

## Original brief and the rejected v1

The original brief makes photographs the emotional centre and explicitly separates within-page photo changes from destination page turns. It requests a real multi-agent implementation, a working opening/two-destination prototype, independent criticism and a polished experience. The corrected requirements sharpen these obligations after the user rejected v1.

| User requirement | Rejected v1 symptom | Locked rebuild decision and evidence needed |
|---|---|---|
| Premium living travel diary | Static, text-heavy presentation | Original-photo textures on both pages; tiny destination/date labels; continuous visible photo motion in an unchanged spread. |
| Physical opening and elegant paper turns | Blank rotating rectangle | Three-dimensional cover opens in 3.0 seconds. A subdivided, visibly curved, two-sided photographed leaf turns in 1.6 seconds. Watch the complete movement. |
| Photographs change on the same open pages | Slideshow disguised as page changes | Maintain the same resting page mesh UUIDs, camera pose, book transform and page layout through every beat of a chapter. Refresh textures only. |
| Preserve original photographs and people | Cropped or distorted family images | Full-source proportional contain drawing, including all four edges. Show large photographs without clipping people, stretching, or retouching faces. |
| Personal chronological journey | Unverified captions or inferred scenes | Use source capture timestamps and supplied date/stop associations. Unknown dates and exact places remain unresolved. No film paragraphs. |
| Quiet replaceable music and usable film | Detached audio/control claims | One user-started track, synchronized pause, functional mute, navigation, fullscreen and reduced-motion fallback. Test them in the running film. |
| Independent QA and actual specialist work | Unsupported “PASS” | Existing source, unit checks and previews establish module work only. Independent QA must inspect continuous integrated playback and report defects before any final PASS. |

This build is the corrected four-destination prototype, not a claim that every stop in the Canada/USA trip or every Drive record has been produced.

## Decisions after inspecting the actual specialist work

I read `chapters.ts`, `pagePainter.ts`, `bookGeometry.ts`, its test suite and `audio.ts`. I also read their specialist documents, the photo inventory and media QA, and directly inspected both art spread previews and the disputed source photographs. The following decisions override conflicting timing examples or tentative recommendations in those specialist documents.

| Specialist contribution | Decision | Required correction or integration |
|---|---|---|
| Story: four dated chapters, original-photo arrays, chronological validator | Retain the structure and eight-second beats. | Story owner/parent replaces the two sources below and removes Toronto's intermediate scenic beat. Do not hard-code three beats in the engine. |
| Art: seeded ivory paper, sparse labels, proportional mounts and safe whole-image motion | Retain. Preview has credible photographic hierarchy and no paragraphs. | Director corrected the actual 0.8-second dissolve mismatch to the shared 1.2-second story timing. Labels and paper must remain stationary. |
| Media: original/derivative provenance and clean selections | Use the verified metadata and cleaner replacements. | One image-description claim is incorrect; see the exact review below. Media review is not film QA. |
| Motion: dense, continuously deformed leaf with fixed spine and reverse path | Integrate the actual geometry. | Engineer adds two different photo-bearing face maps, proper reverse UV orientation, thin edges, sheet elevation and moving localized shadows. Geometry alone is not a finished page turn. |
| Audio: one gesture-gated, looping, replaceable controller | Integrate unchanged. | Start/Resume invokes native play within the user action. Listen in the integrated film; a resolved promise does not prove sound. |

### Exact source-edit decisions

1. Replace NOTL's last-beat left `20261011_171703.jpg` with `20261011_171806.jpg`, dimensions `1600 × 1329`, source stamp `2026-10-11T17:18:11`. Direct inspection confirms the original has large finger intrusions at the left edge. The replacement is a clean, human-present image in the same sequence and precedes the right photo at 17:19:15. Do not crop or reconstruct the obstructed source.
2. Replace Bala's first-beat left `20261016_134443.jpg` with `20261016_134219.jpg`, dimensions `1600 × 746`, source stamp `2026-10-16T13:42:20`. The cleaner two-adult autumn image is preferred. Direct inspection of `134443` shows three adults, not a foreground child with a face cut off at the bottom. Its foreground head reaches the source's top edge and the central adult is soft. The media report's child-cutoff statement must not be repeated as verified evidence. The replacement precedes the following 13:53:31 portrait.
3. Remove Toronto's `20261018_190034.jpg` / `20261018_190055.jpg` beat. The first is visibly soft distant swans and cluttered shore; the second repeats a skyline already established. The final chapter uses the two clean beats `183325/184539` then `190757/191242`. Do not replace the removed beat with filler or an extra curl.

The resulting direction contains 11 beats and 22 unique photographs. These are committed editorial decisions; the Story owner or parent must implement them in `chapters.ts` and update `STORYBOARD.md`. Those files were not changed by the director.

## Large photographs and minimum whitespace

Keep the book close enough to read faces: target roughly 90% of the available film width with the complete cover and page edges still visible. The stage is responsive 16:9. Controls live outside the film and disappear in immersive playback. No large surrounding website title, dashboard panel or caption column competes with the photographs.

Within each page, the existing `928 × 1184` photographic field is retained on a `1024 × 1365` sheet. Use the maximum legal full-frame contain size inside the field, with only the narrow cream mount. Do not shrink photographs to make room for ornamental whitespace. Labels remain at the existing small scale; no explanatory blocks are added.

The actual landscape/portrait preview contains substantial cream space above and below its landscape original. A single wide panorama cannot fill a portrait sheet without cropping or distortion. The 79% field reservation is not 79% actual photo-pixel coverage. Source preservation takes precedence over an impossible coverage claim. Necessary aspect-ratio space is accepted; avoidable padding is rejected. Two compatible original photographs per page may be curated later under the fixed-slot and chronological contracts, but repeated photographs, blurred duplicates or invented filler are forbidden.

Photographic scale is judged in the running book, not in a standalone canvas screenshot. If faces are too small, first enlarge the book within the viewport and remove external UI competition. Never solve this by cutting off original source content or by changing the camera during a hold.

## Locked timing and physical behavior

| Phase | Duration | Required screen behavior |
|---|---|---|
| Closed cover → open book | 3.0 s | Thick linen/leather cover rotates physically at the binding and reveals the first photographs. The lower cover and page stack remain grounded. No flat rectangle masquerades as the cover. |
| One photo beat | 8.0 s | Both resting pages remain fixed. Incoming photographs dissolve over the first 1.2 s after beat zero; the full-source photograph has restrained 1.02 relative-scale motion only inside the mount. |
| Destination boundary | 1.6 s | One visibly bending photographed sheet curls right-to-left with a fixed spine, thin edge and localized moving shadow. Reverse navigation retraces left-to-right. |
| Unfinished closing | 3.0 s | Preserve the last photographs while beginning a modest cover-closing gesture. End partly open, with photographs still visible; no blank next leaf, fabricated fifth chapter or concluding essay. |

The corrected nominal runtime is 98.8 seconds before user pauses or navigation. Older examples of four-second openings, 2.4-second turns, six-second endings, and 0.8-second dissolves are superseded. The motion specialist's 1.65-second recommendation is rounded to the locked 1.6-second target.

The book and camera are completely still during photo holds and ordinary dissolves. No orbit, bobbing, paper flutter or page-edge wobble is used to manufacture cinematic movement. Physical geometry moves only during the opening, destination boundary or unfinished closing. Paper fibres and labels do not animate.

The turn's front shows the outgoing right-page photographs. Its back shows the incoming left-page photographs, oriented correctly for the camera. The destination's right page is already decoded beneath the leaf. Keep face textures frozen during the entire turn. A two-sided material carrying the same mirrored map is insufficient. The midpoint must visibly bow; a rigidly rotated plane is rejected even if it carries a photograph.

## Engineer acceptance gates

- **Actual book:** visible hardcover thickness, binding, underlying page stack and grounded shadow; a complete 3.0-second hinge opening. No blank “opening slide.”
- **Fixed spread:** stable left/right resting mesh UUIDs, geometry, book transform and camera pose across at least two complete beats. Only canvas pixels change within the destination.
- **Both pages:** large decoded original photographs on left and right throughout each hold. No empty literary page or black placeholder. First chapter assets must be ready before opening begins.
- **Containment:** all source edges survive hold, dissolve and safe-scale motion. No source crop rectangle, cover-fit clipping, distorted aspect ratio, generated replacements or colour filter on faces.
- **Real turn:** dense geometry bends over 1.6 seconds, with different correct-orientation photographs on both faces, visible thin edge and localized shadow. Rebase only at the completed boundary without a jump.
- **Timeline:** one owner advances opening, hold, dissolve, curl and ending. Pause freezes every phase immediately, including a partly turned sheet, and pauses music without a delayed fade. Resume continues the saved phase.
- **Navigation:** Next/Previous selects destinations, never ordinary photo beats. Handle two-beat Toronto and future shorter/additional chapters from data. Do not restart the soundtrack at each chapter.
- **Reduced motion:** preserve both pages and chronology; skip lifted cover/curl and photo pan/zoom. Use a restrained flat-spread crossfade at destination and beat changes. With the current painter contract, fixed resolved photo progress plus an engine-owned texture blend avoids reintroducing photo motion.
- **Controls and failures:** Start/Resume is a gesture-safe audio path. Mute does not pause. Fullscreen does not clip the book. Surface missing-image/WebGL errors outside the film; do not silently certify empty paper as success.
- **Performance:** cap renderer pixel ratio and dynamic texture refresh. Do not recreate geometry, materials, canvases or audio on every frame. Resize is allowed to reframe a full book; no automatic reframing happens during a held chapter.

## What was changed and what was actually checked

The director made one small code correction in `pagePainter.ts`: `DISSOLVE_FRACTION` now derives from `DIARY_PHOTO_DISSOLVE_SECONDS / DIARY_BEAT_SECONDS`, currently `0.15`, rather than a hard-coded `0.1`. The public contract, paper design, original-image drawing and module ownership remain unchanged. The associated source comment was updated. `VISUAL_DESIGN_SYSTEM.md` still describes the earlier 10% timing and needs its owner's update.

A targeted strict TypeScript check of `chapters.ts` and the corrected `pagePainter.ts` completed successfully. The two existing canvas previews and the eight disputed/alternative original-image reads are direct artistic evidence, not an integrated-motion review. The independent runtime critic must still watch opening, consecutive beats, an entire curl, the next destination and the unfinished closing. Final creative review remains open until that running film exists and has been independently inspected.

A new real Chromium regression of the corrected painter decoded all 24 sources in the current unedited story snapshot. It measured dissolve alpha `0.7407407407407408` at normalized progress `0.10` and `1` at `0.15`, confirming the 1.2-second timing. Repeated inputs and the prior-end/next-start boundary each changed zero pixel channels. All 27 instrumented photograph draws used the complete source and stayed inside the photographic field. Evidence is saved at `/tmp/livingdiary-director-painter-check.json`. This regression tests the painter, not the integrated book or sound.

## Independent film review

Record continuous playback from Start through at least two complete destinations; include a full photo dissolve and full photographed curl. Inspect all four chapters before a full-film claim. Pair the recording with exact pause/resume samples from hold, dissolve and curl, and with mesh/camera state evidence for a held spread. Screenshots at selected endpoints alone cannot prove motion.

Review the reverse-face orientation, real source-edge visibility, photo scale on both pages, music start/pause/fades, keyboard and chapter controls, fullscreen, reduced motion and a narrow-screen layout. Report each defect with the affected phase/chapter, reproduction steps, evidence and owner. Unit tests, source availability and prior v1 approval must never be substituted for this review. Current verdict: **ready for integration after the explicit source edits; runtime QA not yet passed.**
