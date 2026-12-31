# Storyboard — living family travel diary

## Four destinations, twelve photo beats

The implemented sequence contains 24 distinct original family photographs. Every beat places one photograph on the left page and one on the right. Each destination holds the same physical spread through three eight-second beats. Only the change of destination permits a curling page turn.

The narrative follows the source capture times: Niagara-on-the-Lake on 11 October, Niagara Falls on 12 October, Bala in Muskoka on 16 October, and Toronto Waterfront on 18 October 2026. Family presence carries the sequence. There is no invented voice-over, diary paragraph, photo caption, checklist picture, stock image, airport chapter, or assumed relationship label.

## Opening and unfinished ending

The engine opens the physical cover before revealing the first photographic spread. The cover is sparse; any cover title must stay short. There is no opening text-slide sequence. The first chapter begins with photographs on both pages, not a blank leaf.

After the final waterfront pair, let the photographs remain visible while the engine begins its unfinished closing gesture. Do not introduce a fifth chapter, a blank rotating rectangle, an end-credit paragraph, or a claim that the whole trip has been covered. The data remains open to later destinations.

## Shot timing and source order

Times in the first column are relative to the beginning of each chapter, excluding cover and curl animation. Every row occupies eight seconds. On a beat change, dissolve both photo mounts over 1.2 seconds without changing the page geometry or slot count. This leaves 6.8 seconds with the incoming images fully resolved. Keep any motion inside the mount small enough that the entire source photograph and every person remain visible.

The descriptions below are production notes only. They must not appear in the film. Source times are EXIF wall-clock times from `SOURCE_INVENTORY.json`; no timezone has been inferred. Source filenames sometimes differ from these recorded times by several seconds.

### Niagara-on-the-Lake · 11 Oct 2026

| Chapter time | Left original / source time | Right original / source time | Production intent |
|---|---|---|---|
| 0–8 s | `20261011_152037.jpg` · 15:20:37 | `20261011_152425.jpg` · 15:24:26 | Wide green setting beside an uncropped standing family portrait. |
| 8–16 s | `20261011_154932.jpg` · 15:49:33 | `20261011_160540.jpg` · 16:05:40 | Red-car portrait beside the group selfie; two different compositions, not a car-photo burst. |
| 16–24 s | `20261011_171703.jpg` · 17:17:11 | `20261011_171915.jpg` · 17:19:15 | Wide building view beside the child's full standing portrait. |

The middle beat uses two genuine portrait originals. Repeating an earlier landscape merely to force an orientation formula would weaken chronology and create repetition.

**Boundary:** turn one content-bearing leaf to Niagara Falls. The destination title changes with the new spread, not during an ordinary photo dissolve.

### Niagara Falls · 12 Oct 2026

| Chapter time | Left original / source time | Right original / source time | Production intent |
|---|---|---|---|
| 0–8 s | `20261012_085550.jpg` · 08:55:51 | `IMG_20261012_090214.jpg` · 09:02:10 | Wide waterfall setting and the family in red ponchos. |
| 8–16 s | `IMG_20261012_090842.jpg` · 09:08:42 | `20261012_092927.jpg` · 09:29:28 | Water and mist beside a later portrait that includes the falls. |
| 16–24 s | `20261012_094055.jpg` · 09:40:55 | `20261012_114611.jpg` · 11:46:12 | A wide close family photograph followed by a later standing group photograph outdoors. |

All three beats pair a landscape with a portrait. The near-identical `090214`/`090216` pair and `092858`/`092900` burst are not replayed. Evening indoor toy photographs are excluded because this chapter should not assign an unverified location to them.

**Boundary:** turn to Bala. The omitted calendar days are not represented by invented travel scenes.

### Bala · Muskoka · 16 Oct 2026

| Chapter time | Left original / source time | Right original / source time | Production intent |
|---|---|---|---|
| 0–8 s | `20261016_134443.jpg` · 13:44:43 | `20261016_135330.jpg` · 13:53:31 | Three-person landscape selfie and a standing portrait beside red chairs. |
| 8–16 s | `20261016_135454.jpg` · 13:54:54 | `20261016_145601.jpg` · 14:56:01 | Two distinct portraits, one under a red tree and one in the town setting. |
| 16–24 s | `20261016_152303.jpg` · 15:23:03 | `20261016_153217.jpg` · 15:32:17 | Group portrait on the wooded path, then a later wide view of the path. |

The sequence moves from shared portraits to the quieter wooded setting without adding narration. Only one landscape selfie from the closely spaced `134443`/`134505` pair is used. The many similar standing path portraits are reduced to one group image. The dark `015523` image has no useful verified destination content and is excluded.

**Boundary:** curl to Toronto Waterfront. Preserve visible original photos on the turning leaf's front and back.

### Toronto Waterfront · 18 Oct 2026

| Chapter time | Left original / source time | Right original / source time | Production intent |
|---|---|---|---|
| 0–8 s | `20261018_183325.jpg` · 18:33:25 | `20261018_184539.jpg` · 18:45:40 | A family portrait by the water beside the evening skyline. |
| 8–16 s | `20261018_190034.jpg` · 19:00:35 | `20261018_190055.jpg` · 19:00:55 | Swans and water beside the later skyline view. |
| 16–24 s | `20261018_190757.jpg` · 19:07:58 | `20261018_191242.jpg` · 19:12:46 | Two different people photographed against the waterfront at night. |

The final pair uses two landscape originals rather than repeating a portrait already seen. The almost identical skyline shots at `190232` and `190242` are omitted. There is no physical page turn between these three beats.

## Runtime handoff

`client/src/diary/chapters.ts` exports the exact agreed `DiaryPhoto`, `DiaryBeat`, `DiaryChapter`, and `chapters` contracts. It also exports `DIARY_BEAT_SECONDS = 8`, `DIARY_PHOTO_DISSOLVE_SECONDS = 1.2`, `getDiaryPhotos()`, `validateChapters()`, and opt-in `assertValidChapters()`.

The twelve photographic beats total 96 seconds. An example envelope of a four-second cover opening, three 2.4-second boundary turns, and a six-second unfinished ending totals 113.2 seconds. Opening, turn, and ending durations remain the motion/engine owner's responsibility. The supplied 158.43-second soundtrack is long enough for this envelope without imposing music-driven cuts.

Use one stable photo mount on each page throughout a chapter. Preserve the original dimensions using contain, not cover. Landscape originals should remain landscapes inside the mount; no portrait conversion, crop, stretched pixel geometry, forced sepia, or face replacement is permitted. The page painter may shift the contained photo gently within safe padding, but neither its mount nor its source pixels should cross the physical page edge.

The only film labels are the exact chapter `title` and `date`, placed small and unobtrusively by the painter. The data contains no caption or narrative field. Pause must freeze the shared timeline during a photo dissolve as well as during a curl. Manual chapter navigation changes destinations; it must not turn a leaf for the next photo beat. Reduced-motion mode preserves the photo sequence and readable holds while simplifying physical movement.

To extend the album, append a `DiaryChapter` with a unique id, a destination title, a date formatted `D Mon YYYY`, and at least two beats. Both pages need photographs, with two or three photographs total per beat and unchanged left/right slot counts within the chapter. Supply positive local derivative dimensions and strictly formatted source wall-clock timestamps. Keep all photographs in source-time order across chapters. Unknown capture dates or locations stay out of the resolved film until identified.

## Corrections to rejected v1

| Rejected v1 behavior | Implemented story/data correction | Integration obligation |
|---|---|---|
| Static, text-heavy slides | All twelve beats specify original photos on both pages; no caption paragraphs exist. | Painter and engine must visibly dissolve photographs while retaining the same spread. |
| Blank rotating rectangle | Every destination has photographs available before a boundary turn. | Turn a bent, two-sided textured leaf with visible content, edge and moving shadow. |
| Cropped or distorted people | Each selected original carries its actual derivative width and height. | Use proportional contain mounts and safe motion, never source cropping. |
| Repetitive bursts | Twenty-four unique sources are selected; close bursts and redundant skyline shots are omitted. | Do not insert additional duplicates as transition placeholders. |
| Unsupported QA claims | Narrative tests check data, not the animated experience. | Independent QA must watch continuous playback and inspect pause, turns, and both pages. |

## Narrative verification and remaining review

The isolated TypeScript module type-checks. Automated data checks verify 24 unique local sources, derivative dimensions against `LOCAL_ASSET_METADATA.json`, recorded EXIF times, chronological order, and the three-beat structure. Negative tests exercise repeated photos, empty pages, reversed chronology, mismatched dates, invalid dimensions, invalid timestamps, and changed page slot counts. Generic validation accepts a shorter two-chapter prototype and additional well-formed chapter data; it does not assume four destinations.

The source inventory contains multiple records with the same filename. Most repeated records agree, but `20261011_171914.jpg` has conflicting capture times across records. It was removed from selection in favor of the unambiguous `20261011_171915.jpg`. No conflicting-timestamp asset remains in the selected sequence.

This is a completed data/storyboard contribution, not a visual QA verdict. The independent critic still needs to inspect the integrated film's live movement, photographic legibility, proportional mounts, curl textures, and pause behavior. Destination labels follow the provided day/stop map; this storyboard does not infer individual venue names or family memories from the photographs.
