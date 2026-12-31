# Visual design system — original-photo living diary

**Agent 3: Art Director. Implemented module:** `client/src/diary/pagePainter.ts`.

## Approved treatment

The actual family photographs remain untouched and are the only pictorial content. A fine ivory sheet, cream photographic mounts, restrained serif labels, and a quiet gutter shadow support them. There are no scraps, tape, stickers, maps, essays, checklist captions, stock pictures, generated faces, filters, or substitute memories.

The rejected text-heavy slide treatment is not retained. Each page reserves a 928 × 1184 photographic field: approximately 79% of the 1024 × 1365 texture. The sole text is the chapter's supplied destination, its supplied date, and a small numeric folio. The page has no explanatory paragraphs or caption cards.

## Material and typography

| Element | Implementation |
| --- | --- |
| Page texture | 1024 × 1365 pixels; fine ivory `#f5eedf` |
| Photography field | x 48, y 112, width 928, height 1184 |
| Mount | Cream `#fffbf2`, 12-pixel margin, proportional to the contained photo |
| Mount relief | Soft 16-pixel blur; 2-pixel horizontal / 7-pixel vertical shadow offset |
| Destination | Georgia / Times New Roman serif, 29 pixels maximum, reduced only for long supplied names |
| Date and folio | Georgia serif, 17 pixels; warm muted `#8b8170` |
| Main ink | Soft warm charcoal `#514b40` |
| Paper detail | Fixed seeded microscopic colour grain and 2300 short, low-opacity fibres |
| Spine | Local 74-pixel gradient on the correct inner edge of each page |

Paper is generated once per side and reused. It never changes with playback progress. Chapter labels are precomposed and remain identical during every within-chapter dissolve. The painter contributes a subtle static binding shadow; actual curling, moving leaf shadows, sheet thickness, lighting, and cover depth remain the scene and geometry agents' responsibilities. Canvas artwork is upright and does not bake in perspective, rotations, or a fake page turn.

## Photo templates and preservation

A **single photograph** receives the full hero field. The whole decoded original is contained and centered; the mount follows its real aspect ratio. **Two mostly-portrait photographs** sit side by side. **Two landscape or mixed photographs** stack with a 24-pixel gap. Larger future arrays use a regular two-column grid and are not silently truncated.

The slot count and pair orientation are chosen from the entire chapter, not the current beat. The physical page, photographic field, label positions, and paper stay fixed. A different photo aspect ratio changes only its proportional cream mount inside that stable field; it does not change the leaf identity or trigger a turn.

Every draw uses the complete original image, without a source crop rectangle or clipping mask. Decoded image dimensions override malformed metadata. No photo is stretched, sepia-tinted, synthesized, blurred into a background, or duplicated as a decorative filler.

**Important geometric limit:** the supplied sequence includes very narrow portrait and panoramic landscape photographs, often only one per page. Containing a single 2.14:1 panorama on a 0.75:1 page cannot yield 75–85% *actual photo pixels* without cropping or distortion. The design therefore gives roughly 79% of each page to the photographic field, but honest cream negative space remains around extreme aspect ratios. This is intentional preservation, not a claim of edge-to-edge coverage. If the director requires denser pages, the story/media agents should curate two compatible originals per page where chronology allows; the painter already supports that layout. It must not invent filler photographs or sacrifice people at the source edges.

## Within-spread animation

`paintPage(canvas, chapter, side, beatIndex, beatProgress, images)` accepts normalized hold progress in **0…1**. The first **10%** of beats after beat zero smoothly dissolves the previous photograph layer into the current one. Beat zero appears immediately because a chapter-boundary leaf turn already performs the physical transition. Previous photographs freeze at their final hold position during the dissolve.

The dissolve uses opaque layers with identical paper and labels: previous at full opacity, current at eased opacity. This avoids the unwanted brightness dip produced by simply drawing two independently faded images over paper. No black frame or blank rotating rectangle is introduced.

Photographs exhibit a deterministic **1.02 relative-scale** move, always within the maximum full-frame contain size. Small translation remains inside the spare cream margin. Even at maximum scale the complete source frame remains visible. Motion is calculated entirely from the source filename and supplied progress; there is no internal clock or random flicker. A paused scene that repeats the same inputs receives identical pixels. At reduced-motion setting, the scene can hold photograph progress at a constant value; no hidden painter animation can override it.

The painter never calls a physical page-turn operation. It only updates pixels on the same canvas texture. The scene must request a Three.js texture refresh after painting and retain the same leaf mesh throughout a chapter.

## Integration and degraded assets

- Exact public exports: `createPageCanvas(): HTMLCanvasElement` and `paintPage(...): void`.
- Source types and ordered chapter data are imported from `./chapters`.
- Preload the existing `/photos/…` originals into the supplied `Map<string, HTMLImageElement>`.
- Supply the real beat index and normalized hold progress; do not pass wall-clock seconds or curl progress.
- Paint both sides. Page labels come only from `chapter.title` and `chapter.date`; no additional location inference is performed.
- If a current asset is not decoded, keep the previous loaded **original** in that slot. If neither exists, retain the quiet paper, not an error card, fake family image, or stock substitute. The scene should report preload failures outside the film.
- Missing images, empty beat arrays, nonfinite progress, and out-of-range beat indices do not throw. An unavailable 2D context is treated as a no-op.
- Cache lifetime follows the caller's canvases through a `WeakMap`; only two paper backgrounds are shared. This is a pure browser compositor, not a WebGL or audio owner.

## Verification scope

The isolated TypeScript check succeeded. A real system Chromium session imported the Vite module and decoded all **24 selected originals**. It rendered every current chapter/beat/side, a two-portrait template, a two-landscape template, missing assets, invalid progress, and an empty chapter without exceptions. All **28 instrumented original draw calls** used the full-frame five-argument canvas API and remained within the photographic field.

Repeated identical inputs changed **0 pixel channels**. Changing hold progress from 0.3 to 0.9 changed **1,336,367 channels** in the photograph region while changing **0 channels** in the static header. The next beat at progress zero matched the previous beat at progress one exactly (**0 channels changed**). The dissolve midpoint differed from both the prior frame and the settled replacement, demonstrating a real in-page blend. The rendered landscape/portrait and portrait/portrait spreads were visually inspected: original edges and people were retained, mount shadows were visible, and there were no caption blocks or black placeholders.

Temporary browser evidence is at `/tmp/livingdiary-art-preview.png` and `/tmp/livingdiary-art-portrait-preview.png`; the standalone harness is `/tmp/livingdiary-art-check.py`. These are implementation checks only. Continuous integrated film review, credible curl geometry, sound synchronization, fullscreen, controls, and independent creative approval belong to the integration/QA agents. This document does not declare the complete film “QA PASS.”
