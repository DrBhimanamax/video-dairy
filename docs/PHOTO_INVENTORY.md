# Photo inventory — approved living diary rebuild

**Owner:** Agent 4 · Photograph & Media Specialist. **Review scope:** local source provenance, dimensions, capture metadata and photographic suitability. This is not a runtime animation QA approval.

## Source integrity and scope

The film assets are 77 original-family-photo derivatives in `/home/ubuntu/livingdiary/client/public/photos`. The corresponding preserved full-resolution sources are in `/home/ubuntu/family-travel-film/app/photos`, and the earlier optimized copies are in `/home/ubuntu/family-travel-film/app/photos-web`. No photographs were downloaded, edited, cropped, deleted or replaced during this review. The forbidden checklist exports in `drive-data/caption-photos` and `drive-data/caption-photos-png` were not used.

All 77 local files decode, match `LOCAL_ASSET_METADATA.json`, and are byte-identical by SHA-256 to their preserved optimized copies. All 77 full-resolution sources exist and have a byte size matching a record in `SOURCE_INVENTORY.json`. After source EXIF orientation is applied, all derivative dimensions exactly equal a proportional resize to a 1600-pixel long edge, rounded to whole pixels. This supports full-frame proportional preservation; it is not a forensic identity audit or a claim that the renderer contains every source edge.

The Drive catalogue contains **894 records, not 894 unique photographs**: 843 JPEG records and 51 MP4 records, with 750 unique filenames across both media types. Repeated filenames can refer to duplicated uploads or different pictures. There are no byte-identical duplicates among the 77 local derivatives, but there are numerous visually redundant bursts. Preserved full-resolution source bytes total 564,255,930; the 77 local derivatives total 18,916,674.

The contact sheet `/tmp/contact2.jpg` was visually reviewed, followed by direct reads of all 24 currently selected chapter photographs and several alternatives/rejections. The sheet is only a review aid: it is never film content. Scene descriptions below are production metadata, not on-screen captions.

## Timing and location rules

Use source `imageMediaMetadata.time`, corroborated against local source EXIF when names collide. Do not sort solely by filename, Drive upload time, or the lexical placement of `IMG_` files. Source time is camera wall-clock time; no timezone or cross-camera clock synchronization has been established. Only date/destination labels belong in the film.

The four chapter date/destination associations come from the supplied project stop map: Niagara-on-the-Lake on 11 Oct, Niagara Falls on 12 Oct, Bala on 16 Oct and Toronto Waterfront on 18 Oct 2026. No selected source has usable latitude/longitude metadata. Visible scene evidence is consistent with these chapter groupings, but it does not establish an exact park, business, viewpoint or shooting address. Do not add such labels or invent a family member's name, age, relationship, conversation, emotion or memory.

`IMG-20261011-WA0077.jpg`, `IMG-20261105-WA0318.jpg` and `IMG-20261105-WA0598.jpg` have **no source capture timestamp**. Their filenames provide a messaging/export date hint, not verified capture date or time. Exclude them from the strictly chronological prototype. Never assign midnight, an estimated hour, an adjacent photo's time, or a fabricated EXIF value just to satisfy `DiaryPhoto.stamp`.

`IMG_20261012_090214.jpg` is captured at **09:02:10**, not 09:02:14; `IMG_20261012_090216.jpg` is **09:02:15**. Both belong between `20261012_085550.jpg` at 08:55:51 and `IMG_20261012_090842.jpg` at 09:08:42. The latter precedes `IMG_20261012_091121.jpg` at 09:11:21 and the 09:28–09:29 portrait burst. Several other filenames differ from source times by a few seconds; retain the metadata values below.

There is a catalogue collision for `20261011_171914.jpg`: records include 17:19:14 and 17:19:17 with different dimensions. The preserved local original has EXIF **17:19:14**, size 2,602,292 bytes, and an oriented frame of 1716 × 4000. Size-matching source records are `1LlK4Qy6VlFE_jCT92iB-UEfhqI-aF-uE` and `1SvPZVpP9SEbzaXzY_HlzMZ2mjsTK8RVu`. Do not pick the other record just by name.

## Clean chapter picks

Each row is one photograph, in source order. `L` means landscape and `P` portrait. Preserve the listed proportions with contain-style mounts. Source portraits and panoramas must not be forced into a square or full-bleed page crop. Move or gently scale the entire mounted photo within safe margins, not the people inside a clipped viewport.

### Niagara-on-the-Lake · 11 Oct 2026

| Filename | Derivative / orientation | Source time | Visible scene and editorial role |
|---|---|---|---|
| `20261011_152037.jpg` | 1600 × 900 · L | 15:20:37 | Two adults in a leafy park; clean human-first establishing image. |
| `20261011_152425.jpg` | 746 × 1600 · P | 15:24:26 | Two adults standing on a park path; different composition of the same early park sequence. |
| `20261011_154932.jpg` | 746 × 1600 · P | 15:49:33 | Adult by a red vehicle with another adult visible inside. Usable transitional travel context; exact stop is unresolved, so add no location-specific caption. |
| `20261011_160540.jpg` | 746 × 1600 · P | 16:05:40 | Three-person close group photograph under trees. Retain the existing selfie framing without tighter crop. |
| `20261011_171806.jpg` | 1600 × 1329 · L | 17:18:11 | Clean village facade/flower display. Preferred replacement for obstructed `20261011_171703.jpg`; no additional business label. |
| `20261011_171915.jpg` | 686 × 1600 · P | 17:19:15 | Adult portrait beside a flower-filled street; human foreground relates to the preceding village scene. |

Suggested three held-spread beats are the adjacent pairs in this table. Replacing `171703` with `171806` keeps the final pair in correct time order. Clean reserve: `20261011_171923.jpg` (1600 × 1385, L, 17:19:28), another village facade view. The car-side image is optional rather than a hero; keep it only if the Director wants this modest travel-context bridge.

### Niagara Falls · 12 Oct 2026

| Filename | Derivative / orientation | Source time | Visible scene and editorial role |
|---|---|---|---|
| `20261012_085550.jpg` | 1600 × 746 · L | 08:55:51 | Three people by a lookout rail; scenic context and readable faces. |
| `IMG_20261012_090214.jpg` | 720 × 1600 · P | 09:02:10 | Adult in a pink rain poncho aboard a boat; usable human foreground. Other passengers and the left-edge source framing must remain unchanged. |
| `IMG_20261012_090842.jpg` | 1600 × 900 · L | 09:08:42 | Falls and mist with water in foreground; a scenic breathing image between people photographs. Low contrast comes from the original mist, not an error to replace generatively. |
| `20261012_092927.jpg` | 746 × 1600 · P | 09:29:28 | Three people by a rail with distant falls; distinct from the earlier lookout grouping. |
| `20261012_094055.jpg` | 1600 × 746 · L | 09:40:55 | Two adults with a falls backdrop; readable landscape pairing. |
| `20261012_114611.jpg` | 746 × 1600 · P | 11:46:12 | Adult beside a sidewalk flower bed in a commercial district; later same-day street context, not a separately verified attraction. |

The existing three pairings are suitable. `IMG_20261012_090216.jpg` is a near-burst alternative, not an additional beat. `IMG_20261012_091121.jpg` (1600 × 900, L, 09:11:21) is an alternate falls view; avoid consecutive near-identical scenic holds. The original `20261012_084539.jpg` is a backlit sheltered lookout photograph, **not a home interior**; omit it for exposure/clarity, not a fabricated home attribution.

### Bala · 16 Oct 2026

| Filename | Derivative / orientation | Source time | Visible scene and editorial role |
|---|---|---|---|
| `20261016_134219.jpg` | 1600 × 746 · L | 13:42:20 | Two-adult close photograph with autumn foliage; cleaner replacement for the child-cutoff selfie `20261016_134443.jpg`. |
| `20261016_135330.jpg` | 747 × 1600 · P | 13:53:31 | Adult portrait among autumn trees; a distinct personal composition in the same daytime sequence. |
| `20261016_135454.jpg` | 747 × 1600 · P | 13:54:54 | Adult on a village sidewalk with seasonal/shopfront context. |
| `20261016_145601.jpg` | 747 × 1600 · P | 14:56:01 | Later sidewalk portrait with shopfront context; original scene is busier but readable. |
| `20261016_152303.jpg` | 1200 × 1600 · P | 15:23:03 | Three-person woodland close group image; stronger face/readability choice than numerous adjacent path bursts. |
| `20261016_153217.jpg` | 1600 × 685 · L | 15:32:17 | Adult standing on a wooded path; wider environmental partner to the previous close group image. |

Suggested three held-spread beats are adjacent pairs. The first replacement requires `w:1600, h:746, stamp:"2026-10-16T13:42:20"`. Strong additional reserve: `20261016_134938.jpg` (1600 × 747, L, 13:49:38), a clean two-adult foliage portrait. If used, place it before `135330`, not after the 15:23 woodland group. Do not use the almost-black `20261016_015523.jpg` as an opener or mood image.

### Toronto Waterfront · 18 Oct 2026

| Filename | Derivative / orientation | Source time | Visible scene and editorial role |
|---|---|---|---|
| `20261018_183325.jpg` | 747 × 1600 · P | 18:33:25 | Two adults on a rocky waterfront at dusk; strongest human-first opener. |
| `20261018_184539.jpg` | 1600 × 746 · L | 18:45:40 | Wide skyline across the water; clean destination context. |
| `20261018_190757.jpg` | 1600 × 746 · L | 19:07:58 | Adult portrait with lit towers and a darkening sky; face is readable in the original exposure. |
| `20261018_191242.jpg` | 1600 × 746 · L | 19:12:46 | Another adult portrait with water and towers; readable evening continuation, not a narrative ending. |

Prefer **two held-spread beats using these four clean picks** rather than padding the chapter. The existing intermediate `20261018_190034.jpg` (685 × 1600, P, 19:00:35) shows distant swans and a rough shoreline; it is soft and cluttered, not a clean hero. Its partner `20261018_190055.jpg` (1600 × 685, L, 19:00:55) is a usable lit skyline but repeats the earlier skyline. These two are reserve contextual images, not categorical source rejections. If kept for three beats, the Director should inspect their actual rendered size and justify the scenic-only pair. `190232` and `190242` are redundant later skyline alternatives, not new scenes to pad duration.

## Rejections and redundancy

A rejection here means **exclude from the prototype**, never delete the preserved source.

| Exact files | Decision / evidence |
|---|---|
| `20261016_015523.jpg` | Reject: near-black, unreadable frame; source 01:55:25. Do not generate a replacement face or invent an early-morning destination scene. |
| `20261006_224203.jpg`, `20261006_224205.jpg`, `20261006_224206.jpg`, `20261006_224321.jpg`, `20261006_224322.jpg` | Exclude 6 Oct luggage/terminal clutter sequence from the four-destination prototype. First three are a close burst; later two another burst. No flight route, airport or departure story is established here. |
| `20261011_085337.jpg` | Exclude: non-destination morning home/interior scene with boxes, toys and person. Do not label it NOTL merely because the date matches. |
| `20261011_171703.jpg` | Reject as selected hero: large finger obstruction intrudes along the lower/left edge. Use `171806`, not a crop or AI reconstruction. |
| `20261016_134443.jpg` | Reject as selected hero: foreground child's face is cut by the source bottom edge. Contain preserves the defect but cannot repair it. Use `134219` or, in correct order, `134938`. |
| `20261011_152105.jpg`, `20261011_152403.jpg` | Redundant early park alternatives to `152037`/`152425`; select the clean pair, not every exposure. |
| `20261011_154947.jpg`, `20261011_155001.jpg` | Redundant car-side alternatives to `154932`. |
| `20261011_160403.jpg`, `20261011_160432.jpg` | Related close-group sequence; avoid repeating both alongside `160540`. |
| `20261011_171842.jpg`, `20261011_171914.jpg` | Village portrait alternatives to `171915`; same subject/setting sequence, not extra chapters. Resolve the `171914` catalogue collision before reuse. |
| `IMG_20261012_090216.jpg`, `20261012_092858.jpg`, `20261012_092900.jpg`, `20261012_114647.jpg` | Burst/near-scene alternatives to the selected poncho, rail group and flower-bed portraits. |
| `20261012_204004(0).jpg`, `20261012_204005.jpg`, `20261012_204006.jpg`, `20261012_212501.jpg` | Evening decor/indoor sequence with uncertain exact scene attribution; first three are a close burst. Leave out rather than invent a Falls attraction or later family story. |
| `20261016_134505.jpg`, `20261016_134713.jpg` | Related early autumn group alternatives; not needed beside the clean foliage choices. |
| `20261016_152156.jpg`, `20261016_152220.jpg`, `20261016_152335.jpg`, `20261016_152336.jpg`, `20261016_152422.jpg`, `20261016_152448.jpg`, `20261016_152457.jpg`, `20261016_152524.jpg` | Woodland path/portrait sequence around the selected close group. `152335`/`152336` are especially close; use only a justified reserve, not all eight. |
| `20261018_190232.jpg`, `20261018_190242.jpg` | Redundant skyline alternatives to `184539`/`190055`. |
| `20261105_085148.jpg`, `20261105_120448.jpg`, `20261105_123826.jpg`, `20261105_132627.jpg`, `20261105_134924.jpg`, `20261105_135207.jpg`, `20261105_135800.jpg`, `20261105_140242.jpg` | Outside the approved four-chapter prototype. Their morning/interior and later park scenes are not assigned to a verified destination in this review; preserve for future expansion without invented labels. |
| `IMG-20261011-WA0077.jpg`, `IMG-20261105-WA0318.jpg`, `IMG-20261105-WA0598.jpg` | Defer: unknown capture date/time. Filename messaging dates are not source capture evidence. |

`20261011_165617.jpg` is a same-day park/green-space reserve with a prominent round planting display (P, 746 × 1600, 16:56:18). Its exact attraction is unresolved; do not add a named garden or ceremonial story.

## Story-module handoff

`client/src/diary/chapters.ts` existed and was reviewed. Its 24 selected assets all exist; dimensions and stamps match source records; left-to-right flattened chapter order is chronological; WhatsApp unknown-time files, dark frame, luggage sequence and morning home frame are excluded. Both pages have a photo in each declared beat. These are **data-level findings**, not proof of continuous runtime motion, full-frame rendering, music synchronization or physical turn quality.

**Two actionable source-selection fixes remain in the observed module:** replace NOTL `20261011_171703.jpg` with `20261011_171806.jpg` (1600 × 1329, `2026-10-11T17:18:11`); replace Bala `20261016_134443.jpg` with `20261016_134219.jpg` (1600 × 746, `2026-10-16T13:42:20`). The Story owner should make those changes. The Director should decide whether the soft swan/extra skyline Toronto beat earns its duration. This agent changed neither story nor renderer files.

Keep each chapter's physical spread unchanged during photo dissolves. Only destination changes may curl a leaf. Renderer QA must inspect people and all four source edges throughout zoom/dissolve/curl, including the underside of the turning leaf. No photo-specific paragraph, invented narration or review-table text belongs inside the film.

## Audio preservation

`/home/ubuntu/livingdiary/client/public/music.mp3` is byte-identical to `/home/ubuntu/family-travel-film/app/music.mp3` (3,810,152 bytes). The supplied requirement records 158.43 seconds; this media review did not independently analyze composition, rights or playback synchronization. Use the original replaceable asset, user-controlled playback and fades; those runtime tests belong to Audio and independent QA.

## Complete local manifest

The following machine-derived appendix records every local derivative's orientation, source capture stamp and source-record identity. Missing capture times remain `unknown`; no date has been fabricated. Suitability decisions are given above, and the companion `MEDIA_QA.json` contains the per-file preservation evidence.

| Filename | Derivative | Orientation | Source capture stamp | Suitability | Source ID (matching preserved original) |
|---|---|---|---|---|---|
| `20261006_224203.jpg` | 901 × 1600 | portrait | 2026-10-06T22:42:03 | Exclude: luggage/terminal clutter sequence | `1MR10ftlY0WcXIxQ0icLEEXW_XeCZC31T` |
| `20261006_224205.jpg` | 901 × 1600 | portrait | 2026-10-06T22:42:05 | Exclude: luggage/terminal clutter sequence | `1yATrrfBDJZTE7NYuOVuIvggHYMOmIdhm` |
| `20261006_224206.jpg` | 901 × 1600 | portrait | 2026-10-06T22:42:07 | Exclude: luggage/terminal clutter sequence | `1MjS8GPN8HCxNgDjTHLqqVGYZvuXdOSyN` |
| `20261006_224321.jpg` | 901 × 1600 | portrait | 2026-10-06T22:43:21 | Exclude: luggage/terminal clutter sequence | `13o_CIIW5DNIVTs5geZO_gEmtZEA8Mhqo` |
| `20261006_224322.jpg` | 901 × 1600 | portrait | 2026-10-06T22:43:23 | Exclude: luggage/terminal clutter sequence | `1slv4lMcSb20K_K9iQ8mfInEx0qknu5P3` |
| `20261011_085337.jpg` | 746 × 1600 | portrait | 2026-10-11T08:53:38 | Exclude: non-destination morning interior | `1KE2dDcVtntS3G6hLycGRvVrGPV_sCN4i` |
| `20261011_152037.jpg` | 1600 × 900 | landscape | 2026-10-11T15:20:37 | Recommended clean prototype pick | `1Qqr2ZuA9YQxx4ZW3QvW_NF6AZ8KBoXPH` |
| `20261011_152105.jpg` | 1600 × 685 | landscape | 2026-10-11T15:21:06 | Reserve: related scene or visually redundant burst; do not pad | `1ImYr__rIhJT4tPFaox4Q6qNDPy_Q6I_r` |
| `20261011_152403.jpg` | 746 × 1600 | portrait | 2026-10-11T15:24:04 | Reserve: related scene or visually redundant burst; do not pad | `1wHGm9xbLiSBltyuPYu57YzU1ft9Jc895` |
| `20261011_152425.jpg` | 746 × 1600 | portrait | 2026-10-11T15:24:26 | Recommended clean prototype pick | `1OltT2CSX-wU1S2a9MqWho2o5z9JZ6P8U` |
| `20261011_154932.jpg` | 746 × 1600 | portrait | 2026-10-11T15:49:33 | Usable optional travel-context pick; exact stop unresolved | `1QDmS96Xqdl3pWdnx_Ar-F9n-B6BRfWA8` |
| `20261011_154947.jpg` | 746 × 1600 | portrait | 2026-10-11T15:49:48 | Reserve: related scene or visually redundant burst; do not pad | `1sZM2BWFyqCK9T1Imtw-GwFt8-wuCsGyU` |
| `20261011_155001.jpg` | 746 × 1600 | portrait | 2026-10-11T15:50:02 | Reserve: related scene or visually redundant burst; do not pad | `1ztzdG5p4Ie1wrT-6xHgtEj2tUDyoFfNh` |
| `20261011_160403.jpg` | 746 × 1600 | portrait | 2026-10-11T16:04:04 | Reserve: related scene or visually redundant burst; do not pad | `1cqZd1_uofp7k84LIZqCarCDXH9MofOfp` |
| `20261011_160432.jpg` | 746 × 1600 | portrait | 2026-10-11T16:04:32 | Reserve: related scene or visually redundant burst; do not pad | `1D1OFfyVdOFQq2BDB8agAvlUT6-18kOMe` |
| `20261011_160540.jpg` | 746 × 1600 | portrait | 2026-10-11T16:05:40 | Recommended clean prototype pick | `1PwMVgbWCPbOtMd3keZm8K0iNnI-Z0qGl` |
| `20261011_165617.jpg` | 746 × 1600 | portrait | 2026-10-11T16:56:18 | Reserve: clean or distinct scene; respect source chronology | `1U7hxz9WnSmZs4RBX-S0fGBASaEAXnUQ7` |
| `20261011_171703.jpg` | 1600 × 695 | landscape | 2026-10-11T17:17:11 | Reject: visible finger obstruction | `1fm4JzlG0F2NGuO843TslRR1KemNwPmDX` |
| `20261011_171806.jpg` | 1600 × 1329 | landscape | 2026-10-11T17:18:11 | Recommended clean prototype pick | `1ippTNv1KYNBtcj98EQAJTZHvXPxYc9ur` |
| `20261011_171842.jpg` | 685 × 1600 | portrait | 2026-10-11T17:18:42 | Reserve: related scene or visually redundant burst; do not pad | `1Ar1VrnU2FYNjY0nY5kaQOwHHPe3a1d7M` |
| `20261011_171914.jpg` | 686 × 1600 | portrait | 2026-10-11T17:19:14 | Reserve: related scene or visually redundant burst; do not pad | `1LlK4Qy6VlFE_jCT92iB-UEfhqI-aF-uE` |
| `20261011_171915.jpg` | 686 × 1600 | portrait | 2026-10-11T17:19:15 | Recommended clean prototype pick | `1ltAVbVbgANbdILYq-LlqNQiuY6zPpRIf` |
| `20261011_171923.jpg` | 1600 × 1385 | landscape | 2026-10-11T17:19:28 | Reserve: clean or distinct scene; respect source chronology | `17kXSYxfZHO6KOf9Yl2fLMR8gsBMlmcY4` |
| `20261012_084539.jpg` | 746 × 1600 | portrait | 2026-10-12T08:45:39 | Omit: backlit sheltered lookout; not identified as home | `17F23poJ6YjKdCjDXRK0WAowsb4Y9gra-` |
| `20261012_085550.jpg` | 1600 × 746 | landscape | 2026-10-12T08:55:51 | Recommended clean prototype pick | `1fQmh95hp8Vc4gKwu3BS5HSr1QyuiZqdv` |
| `20261012_092858.jpg` | 746 × 1600 | portrait | 2026-10-12T09:28:58 | Reserve: related scene or visually redundant burst; do not pad | `15ZVCxsma2RH-XqKUrKzV5mKbRLxSH2UI` |
| `20261012_092900.jpg` | 746 × 1600 | portrait | 2026-10-12T09:29:00 | Reserve: related scene or visually redundant burst; do not pad | `1921csrX_3APZR640LztLBCPkG7qhPXI5` |
| `20261012_092927.jpg` | 746 × 1600 | portrait | 2026-10-12T09:29:28 | Recommended clean prototype pick | `1IbZScNYzWlppd6t77sL9LItIz5XpH9JE` |
| `20261012_094055.jpg` | 1600 × 746 | landscape | 2026-10-12T09:40:55 | Recommended clean prototype pick | `1qx7malUTpOUKsDcLbyk3tw7IETAwMZTz` |
| `20261012_114611.jpg` | 746 × 1600 | portrait | 2026-10-12T11:46:12 | Recommended clean prototype pick | `10_h1Q6LSEjC1eaHjU2F5AR5hARBj1x0t` |
| `20261012_114647.jpg` | 746 × 1600 | portrait | 2026-10-12T11:46:48 | Reserve: related scene or visually redundant burst; do not pad | `1vZfil0nlxYEeli2ZFECuGnn0KuL6o6mQ` |
| `20261012_204004(0).jpg` | 686 × 1600 | portrait | 2026-10-12T20:40:04 | Defer: evening decor/indoor scene attribution unresolved | `14OVX6cDLc0P8QOiInBWwi5VGc2Ym5oK0` |
| `20261012_204005.jpg` | 686 × 1600 | portrait | 2026-10-12T20:40:05 | Defer: evening decor/indoor scene attribution unresolved | `1bnbtIDN-bKSTGoI0k-0FPQ7pFH9s2KoG` |
| `20261012_204006.jpg` | 686 × 1600 | portrait | 2026-10-12T20:40:06 | Defer: evening decor/indoor scene attribution unresolved | `1dKJ9OPL9viP4fkHCfjJepPz0_rMclrks` |
| `20261012_212501.jpg` | 686 × 1600 | portrait | 2026-10-12T21:25:01 | Defer: evening decor/indoor scene attribution unresolved | `18WjGm9rxvcY0w7R9fMEWeL29ucvTIyEr` |
| `20261016_015523.jpg` | 686 × 1600 | portrait | 2026-10-16T01:55:25 | Reject: near-black unreadable frame | `1A5P8zpSV0wcRLgDp5w4LX5IJuJmX_LfU` |
| `20261016_134219.jpg` | 1600 × 746 | landscape | 2026-10-16T13:42:20 | Recommended clean prototype pick | `1clKcZI62jLArmXAXY4TBxnSWwrikfp08` |
| `20261016_134443.jpg` | 1600 × 747 | landscape | 2026-10-16T13:44:43 | Reject: foreground child source cutoff | `1bU0TZl9n2-qoACQQvOYeLch6V6E0PywR` |
| `20261016_134505.jpg` | 1600 × 746 | landscape | 2026-10-16T13:45:05 | Reserve: related scene or visually redundant burst; do not pad | `1IOhTyCsqYxHln5a8-1jLb_MGt8MxeyQt` |
| `20261016_134713.jpg` | 747 × 1600 | portrait | 2026-10-16T13:47:13 | Reserve: related scene or visually redundant burst; do not pad | `1R7SUY7lksIs4VVa91zkM2n_Fzk1TOXld` |
| `20261016_134938.jpg` | 1600 × 747 | landscape | 2026-10-16T13:49:38 | Reserve: clean or distinct scene; respect source chronology | `1edjeJnnhfR9UPaS74f9SHS4g6jQR-3ay` |
| `20261016_135330.jpg` | 747 × 1600 | portrait | 2026-10-16T13:53:31 | Recommended clean prototype pick | `1SObjnilHcjWk_ojMuNO5MZ6pD3gIP_Ax` |
| `20261016_135454.jpg` | 747 × 1600 | portrait | 2026-10-16T13:54:54 | Recommended clean prototype pick | `1ISKN-U0cEnrmJnLUBPRp6e_ku11h_x0y` |
| `20261016_145601.jpg` | 747 × 1600 | portrait | 2026-10-16T14:56:01 | Recommended clean prototype pick | `1clTm0cgNGtRcQRQYmAYkKApjYX8WJP7Z` |
| `20261016_152156.jpg` | 686 × 1600 | portrait | 2026-10-16T15:21:56 | Reserve: related scene or visually redundant burst; do not pad | `1N-nZ7SpxzkyAvKMtNog-nEfzrWJmqmH-` |
| `20261016_152220.jpg` | 686 × 1600 | portrait | 2026-10-16T15:22:21 | Reserve: related scene or visually redundant burst; do not pad | `1ZJOVIm-FSydoluZEuxHVqtF9r5Cmihuy` |
| `20261016_152303.jpg` | 1200 × 1600 | portrait | 2026-10-16T15:23:03 | Recommended clean prototype pick | `1XRtrgIogZmSKgbuRyyrEJYWsTekHDu0t` |
| `20261016_152335.jpg` | 686 × 1600 | portrait | 2026-10-16T15:23:36 | Reserve: related scene or visually redundant burst; do not pad | `1bQyhycu-0XXbUBVH9muq0eDxgXZ97yug` |
| `20261016_152336.jpg` | 686 × 1600 | portrait | 2026-10-16T15:23:37 | Reserve: related scene or visually redundant burst; do not pad | `1I21t22MKisyXnzLqKvqFcr4DaYDbrITq` |
| `20261016_152422.jpg` | 686 × 1600 | portrait | 2026-10-16T15:24:22 | Reserve: related scene or visually redundant burst; do not pad | `1ZLlEexDJCicXFVp6zsbFtKNMT8RxwCSh` |
| `20261016_152448.jpg` | 686 × 1600 | portrait | 2026-10-16T15:24:48 | Reserve: related scene or visually redundant burst; do not pad | `1NvJAvdz1Ji_OxDdAiVfebd_wCaPaU3M2` |
| `20261016_152457.jpg` | 686 × 1600 | portrait | 2026-10-16T15:24:58 | Reserve: related scene or visually redundant burst; do not pad | `1R0t0zQJD4UGtVoV8LYTkUVS-1KNFGcXC` |
| `20261016_152524.jpg` | 686 × 1600 | portrait | 2026-10-16T15:25:24 | Reserve: related scene or visually redundant burst; do not pad | `1kdAnftizxCZbY8UsrTyfUwNKZDIbaN_y` |
| `20261016_153217.jpg` | 1600 × 685 | landscape | 2026-10-16T15:32:17 | Recommended clean prototype pick | `1HTCZ8K8Y6Zfd3aYswrpdzoN-ryhsDnN6` |
| `20261018_183325.jpg` | 747 × 1600 | portrait | 2026-10-18T18:33:25 | Recommended clean prototype pick | `1d5fv8rd1J_SQoz6OncpZTYU3h3rq5p5C` |
| `20261018_184539.jpg` | 1600 × 746 | landscape | 2026-10-18T18:45:40 | Recommended clean prototype pick | `18wc5U6_IDRq0jQ9apQ6vGuvOEaR3n-7X` |
| `20261018_190034.jpg` | 685 × 1600 | portrait | 2026-10-18T19:00:35 | Reserve: soft distant swans and cluttered shoreline | `1956fZOwtMEVOP3uN29hpIixlWGykQJIV` |
| `20261018_190055.jpg` | 1600 × 685 | landscape | 2026-10-18T19:00:55 | Reserve: usable but repeated skyline subject | `1CmZbJz6XCnfaE_8MKZ5hZCFNY52aTOQi` |
| `20261018_190232.jpg` | 1600 × 685 | landscape | 2026-10-18T19:02:33 | Reserve: related scene or visually redundant burst; do not pad | `1Bn5f_jesuvftuxtQSf0plzogKN3ska3c` |
| `20261018_190242.jpg` | 1600 × 685 | landscape | 2026-10-18T19:02:42 | Reserve: related scene or visually redundant burst; do not pad | `1h9i8voO78H_rF5uvqIQBzTwhjf73E06i` |
| `20261018_190757.jpg` | 1600 × 746 | landscape | 2026-10-18T19:07:58 | Recommended clean prototype pick | `1tF0wIjPtgFIafbGoagVWi59t0jlZEcER` |
| `20261018_191242.jpg` | 1600 × 746 | landscape | 2026-10-18T19:12:46 | Recommended clean prototype pick | `1o6BHN8vVm52cOOry2O7ET6XOYuu-bc3B` |
| `20261105_085148.jpg` | 747 × 1600 | portrait | 2026-11-05T08:51:48 | Defer: outside four-chapter prototype; destination unresolved | `1iUbKqd57DWm1_vvUOI0is8kb4K2XXedq` |
| `20261105_120448.jpg` | 686 × 1600 | portrait | 2026-11-05T12:04:48 | Defer: outside four-chapter prototype; destination unresolved | `1V4Va4id6b6d-KuVIinJey4W8J0dxCigJ` |
| `20261105_123826.jpg` | 685 × 1600 | portrait | 2026-11-05T12:38:26 | Defer: outside four-chapter prototype; destination unresolved | `19FSdqkG1vBTcTLQXE9weXsr-wbjz8yXZ` |
| `20261105_132627.jpg` | 747 × 1600 | portrait | 2026-11-05T13:26:27 | Defer: outside four-chapter prototype; destination unresolved | `1bpg_3KRVsTASLA5Qoy6F9XK6KMWfdd1a` |
| `20261105_134924.jpg` | 686 × 1600 | portrait | 2026-11-05T13:49:24 | Defer: outside four-chapter prototype; destination unresolved | `1hFij0nIX18nnuPqDB6wO_byqzCvJUNlv` |
| `20261105_135207.jpg` | 1200 × 1600 | portrait | 2026-11-05T13:52:08 | Defer: outside four-chapter prototype; destination unresolved | `13tRvX0h242mdReesMOI-Onpo4N9lMaAw` |
| `20261105_135800.jpg` | 686 × 1600 | portrait | 2026-11-05T13:58:00 | Defer: outside four-chapter prototype; destination unresolved | `1l5yvT07-8kO3oU6NsAxnxdKP6OdSbyXa` |
| `20261105_140242.jpg` | 685 × 1600 | portrait | 2026-11-05T14:02:42 | Defer: outside four-chapter prototype; destination unresolved | `1_3YoEJdB67Ogmc68yXCAeB2yEs5hjPrQ` |
| `IMG-20261011-WA0077.jpg` | 746 × 1600 | portrait | unknown | Defer: unknown capture timestamp | `1LPzqL1V9996keVuEByr2CRcDGVXx9YCT` |
| `IMG-20261105-WA0318.jpg` | 685 × 1600 | portrait | unknown | Defer: unknown capture timestamp | `170sSyMI1dsO3O9WjHp29z8ZyoRHTuIhw` |
| `IMG-20261105-WA0598.jpg` | 685 × 1600 | portrait | unknown | Defer: unknown capture timestamp | `1I7kKEX4BC5ebdzpfPJwpnPO1RhqyQHOj` |
| `IMG_20261012_090214.jpg` | 720 × 1600 | portrait | 2026-10-12T09:02:10 | Recommended clean prototype pick | `1fDBQSEi6zKE8lFTB6bXdpR6D4fn19YO_` |
| `IMG_20261012_090216.jpg` | 720 × 1600 | portrait | 2026-10-12T09:02:15 | Reserve: related scene or visually redundant burst; do not pad | `14oyZm41GH9ZghBsTpwcIEr2g5CrQuEnr` |
| `IMG_20261012_090842.jpg` | 1600 × 900 | landscape | 2026-10-12T09:08:42 | Recommended clean prototype pick | `10qSBuUIwGJaNiBsvo5SMKHocHyv7E2LL` |
| `IMG_20261012_091121.jpg` | 1600 × 900 | landscape | 2026-10-12T09:11:21 | Reserve: clean or distinct scene; respect source chronology | `1EQgqujr1OfqXoH45--G0-KE1RhjsJ1sK` |
