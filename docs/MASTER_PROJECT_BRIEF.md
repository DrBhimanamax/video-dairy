# Master project brief — living family travel diary

**Production decision:** integrate the original-photo cinematic linen photobook in `CREATIVE_DIRECTION.md`. Build the corrected prototype now; do not ask the user to approve another set of cards. **Current status:** specialist modules reviewed; director's small painter timing fix tested; source edits and integrated engine/UI/independent QA still required.

## Deliverable and scope

Deliver a working responsive 16:9 browser film in the existing managed React/Vite/TypeScript project at `/home/ubuntu/livingdiary`. A dimensional cover opens, both photographic pages stay held through multiple photo changes, a real photographed paper leaf curls at the destination boundary, and the next destination plays. The last photographs remain visible during an unfinished, partly open closing gesture.

The corrected prototype covers Niagara-on-the-Lake, Niagara Falls, Bala · Muskoka and Toronto Waterfront. This exceeds the original brief's minimum two-destination sample. It does not cover the entire Canada/USA trip, every Drive file or the later unresolved photographs. The architecture must allow more chapters without hard-coded beat or destination counts.

## Authoritative documents

`requirements.md` supplies the corrected non-negotiables. `architecture.md` supplies the exact module contracts and team boundaries. `docs/ORIGINAL_BRIEF.txt` preserves the user's original request. `docs/CREATIVE_DIRECTION.md` consolidates specialist decisions and locks the cinematic treatment.

The director's timing and source-edit decisions supersede tentative recommendations and stale examples in the specialist documents. No document, test result or previous iteration grants a runtime QA PASS. The independent critic owns that verdict after continuous integrated playback.

## Assets and factual boundaries

The picture source is the user's original Drive folder **Canada Usa Trip 2026**, ID `1T2Ga-RrVAXeGAEByOyc1roiIuNvL1n_7`. The sheet supplies only the day/stop map. The film uses the preserved original-family-photo derivatives at `client/public/photos`; there are 77 available local pictures. Full-resolution originals and earlier optimized copies remain preserved under `/home/ubuntu/family-travel-film/app`.

The catalogue has 894 records, including repeated filenames and videos; it is not 894 unique selected photographs. The media specialist verified local derivative-copy hashes, full-frame proportional dimensions and source metadata. Those checks establish the media inputs, not their rendered containment during a turn.

Never use checklist pictures, checklist captions, contact sheets, stock images, generated faces, reconstructed family pixels, invented memories or narration. Never delete excluded sources. Source capture wall-clock timestamps determine sequence; filename/upload time is not a substitute. Unknown timestamps stay unresolved. Exact shooting coordinates and cross-camera clock synchronization are unresolved; supplied chapter/date labels do not justify invented venue names or family stories.

Use the existing `client/public/music.mp3`, served as `/music.mp3`, unchanged and replaceable. Its measured duration is 158.43 seconds. The audio specialist did not create a new composition for this rebuild, and Suno was not used for this asset. No music rights clearance or measured loudness result has been supplied.

## Locked sequence and timing

| Order | Chapter label | Source date | Beats after source edits | Original photographs |
|---|---|---|---:|---:|
| 1 | Niagara-on-the-Lake | 11 Oct 2026 | 3 | 6 |
| 2 | Niagara Falls | 12 Oct 2026 | 3 | 6 |
| 3 | Bala · Muskoka | 16 Oct 2026 | 3 | 6 |
| 4 | Toronto Waterfront | 18 Oct 2026 | 2 | 4 |

Each beat lasts eight seconds, including its 1.2-second photo dissolve after beat zero. The chapter stays physically open through every beat. The first beat is already decoded when the cover or incoming chapter leaf reveals it. At every beat, the left page and right page each carry an original photograph.

The cover opens physically in 3.0 seconds. The three destination boundaries each have a 1.6-second photographed curl. The unfinished closing lasts 3.0 seconds and ends partly open. Eleven photo beats contribute 88 seconds; the nominal complete prototype lasts 98.8 seconds without user pauses or navigation. Earlier storyboard examples of 113.2 seconds are obsolete after this direction.

### Immediate Story-owner/parent actions

| File/action | Exact implementation | Acceptance |
|---|---|---|
| NOTL last-beat left replacement | `photo("20261011_171806.jpg", 1600, 1329, "2026-10-11T17:18:11")` replaces `171703`. | Removes a confirmed finger obstruction, preserves chronology before `171915`. |
| Bala first-beat left replacement | `photo("20261016_134219.jpg", 1600, 746, "2026-10-16T13:42:20")` replaces `134443`. | Cleaner two-adult autumn source, remains earlier than `135330`. Do not repeat the media report's incorrect child-cutoff claim about `134443`. |
| Toronto beat removal | Delete the intermediate `190034`/`190055` beat. Keep `183325/184539`, then `190757/191242`. | Two strong beats without soft scenic filler or a new page turn. |
| Storyboard refresh | Update the selected sources, 11-beat/22-photo totals and locked opening/turn/closing timing. | Production notes remain documentation only, never film captions. |
| Validation rerun | Run `validateChapters()`/`assertValidChapters()`, compare dimensions/stamps with local/source inventory, and preload every selected asset. | Unique sources, source-time order, matching dates, both pages populated and fixed chapter slot counts. |

These three data changes are directed, not yet implemented by Agent 1. Agent 1 owns only the two consolidated documents and the explicitly authorized small painter fix.

## Visual and motion requirements

The single treatment is flax linen, warm leather binding, ivory paper, narrow cream mounts, small serif chapter/date labels and natural side light. Photography appears at its largest legal proportional contain size. Avoid large website title blocks, text pages, decorative padding and any generic dashboard treatment.

The entire book stays legible inside the 16:9 stage, targeting about 90% of the available width. The complete cover edges remain visible. Both pages are photographic. Extreme panorama/portrait aspect ratios can require cream space; do not claim the painter's 79% photographic-field reservation is 79% actual image coverage. Eliminate unnecessary padding and UI competition before considering any newly curated original-photo pair. Cropping or repeating photographs to fake density is forbidden.

The camera and book transform stay completely still during photo holds. Labels, paper grain, slot count and resting page mesh UUIDs remain unchanged. The painter updates pixels on the same physical page textures; a photo change never creates a new page or invokes a turn. Original photographs may make the implemented safe 1.02 relative-scale move inside the contain fit.

The engine must use the subdivided paper geometry, not a rigid plane rotation. A turning leaf has different original-photo compositions on its front and back, correct back-page UV orientation, a thin visible edge, sheet elevation, localized moving shadow and a fixed spine. Freeze those face textures through the full turn. Reveal the new right page underneath and settle without a rebase pop. Show a real thick cover hinged open over three seconds before the first held spread.

## Exact module contracts

| Owner/module | Contract and integration duty |
|---|---|
| Story · `client/src/diary/chapters.ts` | `DiaryPhoto {src,w,h,stamp}`; `DiaryBeat {left:DiaryPhoto[],right:DiaryPhoto[]}`; `DiaryChapter {id,title,date,beats:DiaryBeat[]}`; exports `chapters`. All sources `/photos/<filename>`, with source timestamps. Also exports shared beat/dissolve constants, flattening and validation helpers. |
| Art · `client/src/diary/pagePainter.ts` | `createPageCanvas():HTMLCanvasElement`; `paintPage(canvas,chapter,side:'left'|'right',beatIndex,beatProgress,images:Map<string,HTMLImageElement>):void`. Normalized hold progress, no hidden clock. Fixed chapter layout and full-source drawing. |
| Motion · `client/src/diary/bookGeometry.ts` | `createLeafGeometry(width,height):THREE.BufferGeometry`; `updateLeafGeometry(geometry,width,height,progress,direction?):void`; pure `leafPoint` test helper. Right-to-left fixed-spine curl; reverse navigation supported. Engine supplies face maps, edge and shadows. |
| Audio · `client/src/diary/audio.ts` | `createDiaryAudio(src="/music.mp3")` returns `play`, `pause`, `setMuted`, `fadeTo`, `dispose`. One persistent replaceable audio element. |
| Engineer · `client/src/diary/BookScene.tsx` | Default React `forwardRef`; props `{playing:boolean,muted:boolean,onState:(state)=>void}`; handle `{start():void,replay():void,next():void,previous():void}`; callback state `{phase:string,chapter:number,beat:number,progress:number,ready:boolean,error?:string}`. Owns Three scene and one timeline, independent of Home UI. |
| Production/integration · `client/src/pages/Home.tsx` and `client/src/diary/diary.css` | Import `BookScene` and `chapters`. Minimal start/play/pause/mute, next/previous chapter, replay and fullscreen controls outside the film. Immersive controls hide without obstructing playback. |

No new APIs or module-contract substitutions are authorized in this handoff. Use one timeline owner, persistent canvases/meshes/materials, capped pixel ratio and 20–30 fps dynamic texture refresh. Do not rebuild the scene or restart audio on every beat/render.

## Audio, controls and reduced motion

Start and Resume must invoke audio `play()` directly within the user-action path, before awaiting assets or using a timer. Set an opening fade from zero to the existing `0.28` playback setting over about 1.2 seconds. Keep the track continuous through destination navigation. Mute does not pause or seek. A fresh Replay may dispose/recreate audio to reset it under the existing contract.

Pause freezes cover, photo hold, dissolve, partially curled sheet, unfinished closing and audio immediately. A fade before Pause is forbidden because it would let music continue after the visual freeze. Resume continues saved progress. Use a gentle closing fade while the visual timeline is still running, then pause at the partly open end pose.

Reduced motion preserves the source order and both photographic pages. Skip lifted cover/curl and photo pan/zoom; blend flat photo textures/spreads instead. The existing painter combines progress-driven scale and dissolve. The engine can paint resolved photographs at fixed progress and blend stable textures externally to retain fades without scale motion. Do not freeze beat progress halfway through a permanent ghosted blend.

Expose image-load/WebGL/audio failures honestly outside the film. Never insert a fake photo, claim silent playback is audible, or certify an empty parchment page. Fullscreen and narrow screens must retain the complete book. Playback controls need keyboard access and visible state.

## Actual specialist work and remaining ownership

| Agent | Work inspected by the director | Delivery state |
|---|---|---|
| 1 · Executive Creative Director | These two documents; one measured painter dissolve fix. | Consolidated direction complete; final runtime creative verdict open. |
| 2 · Storytelling & Narrative | `chapters.ts`, `STORYBOARD.md`; actual chronological photo data and validators. | Implemented; directed source edits and storyboard refresh remain. |
| 3 · Art Director | `pagePainter.ts`, `VISUAL_DESIGN_SYSTEM.md`, two real canvas previews. | Implemented; director corrected 10% to shared 15% dissolve. Art timing prose needs refresh. |
| 4 · Photograph & Media | `PHOTO_INVENTORY.md`, `MEDIA_QA.json`; eight additional director source-image reads. | Provenance/selection work delivered. Director corrected one unsupported image description. |
| 5 · Cinematographer & Motion | `bookGeometry.ts`, `bookGeometry.test.ts`, `MOTION_AND_TRANSITIONS.md`. | Actual deforming geometry and 12-test suite delivered; runtime faces/edge/shadow integration remains. |
| 6 · Music & Sound | `audio.ts`, `AUDIO_DIRECTION.md`. | Actual controller delivered; integrated listening and mobile fade verification remain. |
| 7 · Lead Engineer | Owns `BookScene.tsx` after this handoff. | Upcoming integrated scene/timeline work; not reviewed or certified here. |
| 8 · Independent QA & Film Critic | Must inspect the running film and write `QA_REPORT.md` with evidence. | Upcoming; no runtime QA PASS. |
| 9 · Integration & Production Manager | Owns Home/CSS, tracker, integration notes and truthful final delivery report. | Upcoming UI/production integration; parent records actual agent spawns. |

The parent must report which agents were actually spawned from the execution history. This document does not simulate missing agents or certify upcoming work by listing their roles. Specialist reports of unit checks are scoped to their modules, not independently rerun full-film tests.

## Director's confirmed small fix

The actual painter used `DISSOLVE_FRACTION = 0.1`, producing a 0.8-second dissolve on an eight-second beat. Agent 1 imported the existing story constants and derived the fraction from `1.2 / 8`, yielding `0.15`. No photos, story data, geometry, audio or shared runner configuration were changed.

Strict targeted TypeScript checking of the story/painter passed. A new real Chromium painter regression decoded the existing 24 selected originals, measured blend alpha `0.7407407407407408` at progress `0.10` and `1` at `0.15`, and confirmed zero changed channels for repeated inputs and beat-boundary continuity. All 27 instrumented original draws used full-frame five-argument drawing and remained inside the photographic field. Temporary evidence: `/tmp/livingdiary-director-painter-check.json`.

These are painter checks against the current unedited story snapshot. They do not test cover opening, live WebGL curl, controls or sound. The working localhost service answered HTTP 200 during the check; the corrected integrated book runtime was not present among the diary modules at the director's inspection.

## Independent acceptance and final delivery

Independent QA must watch continuous Start → opening → two full destinations, including consecutive held-spread beats and the entire photographed curl. Full-film review must include all four chapters and the unfinished closing. Save a continuous recording or meaningful frame sequence, console/runtime errors, reproduction steps and actionable owner assignments.

Measure resting mesh UUIDs and camera/book transforms through a beat boundary; they must remain unchanged. Inspect geometry at several points within the turn, both distinct photo faces, UV orientation, sheet edge, shadows and settle continuity. Pause during hold, dissolve, cover and curl, then resume each. Inspect source edges and faces on both pages during all phases. Listen to actual soundtrack start/pause/mute/fades and the loop seam if runtime is extended. Test fullscreen, chapter navigation, reduced motion and a narrow screen.

Agent 9 must maintain `AGENT_TASK_TRACKER.md`, `TECHNICAL_ARCHITECTURE.md` and `FINAL_PRODUCTION_NOTES.md`, preserving these decisions and any confirmed fixes. Keep the previous working version backed up as required by the original brief; the parent verifies backup/checkpoint status. Do not silently overwrite preserved assets or the rejected build's evidence.

The final report must name the actual agents, their implemented work, deliverables, unfinished items, working prototype URL/checkpoint and the exact independent QA verdict. A build success, module test, screenshot, localhost response or director's integration authorization is not final artistic or runtime acceptance. **Present production gate: proceed to integration after the explicit source edits; final QA pending.**
