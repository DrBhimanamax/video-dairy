# Final production notes — integrated photobook prototype

**Production status: integrated player built; awaiting independent runtime QA. Final QA has not passed.** This is the corrected original-photo four-chapter prototype, not the completed Canada/USA trip film.

## Working prototype

The existing app route `/` now mounts the actual dimensional `BookScene` rather than the temporary editorial placeholder. The parent-managed preview is `http://localhost:3000/` in the shared sandbox. Agent 9 did not restart the runtime, make a Git commit or publish a deployment.

A closed flax-linen book is visible immediately on a warm neutral stage. The external Open diary prompt waits for every selected original photograph to decode. Its click calls `BookSceneHandle.start()` synchronously inside the user gesture, then lets the scene's own clock open the physical cover and play the replaceable soundtrack. There is no black opaque start overlay.

The responsive film stage remains exactly 16:9 and is fitted to the viewport. Both photographed pages remain the focus. Minimal external controls show Play/Pause or Replay, previous/next destination, a chapter selector, sound, fullscreen and chapter notes. A segmented progress line shows the current destination and source-associated date. The Cinema toggle hides all ordinary chrome and enlarges the stage without stretching or clipping the resting book.

Portrait devices keep the full landscape spread in a letterbox. A small external suggestion asks the viewer to rotate the device. Short landscape screens use compact single-row controls. The chapter drawer contains the four implemented destinations and future-addition scope. It labels stop/date metadata as provisional and keeps all explanation outside the film.

## Controls and scene ownership

| Input | Player action |
| --- | --- |
| Open diary | Starts the scene and audio through the forwarded handle in the user gesture. |
| Space | Starts, pauses/resumes or replays at the unfinished end. Native button/select keyboard behavior is preserved. |
| Left / Right arrows | Previous / next destination; never ordinary photo beats. |
| Chapter selector / drawer | Queues one physical turn per intervening destination. Navigation resumes playback; competing requests stay disabled until arrival. |
| M | Toggles the soundtrack without changing the visual clock. |
| F | Enters/exits fullscreen on the player shell, retaining the fitted 16:9 stage. A browser refusal is shown outside the film. |
| C / Cinema toggle | Hides/shows ordinary chrome. Escape also restores controls and closes notes. |
| Device reduced-motion preference | The scene listens to the live OS/browser preference; UI transitions are disabled in matching CSS. |

Home does not alter source photographs, compose page pixels, move meshes or create an independent animation/audio clock. The exact imported scene props are `{playing, muted, onState}`. The exact handle is `{start, replay, next, previous}`. Pause, cover motion, within-page photo changes, curled leaves and ending remain Agent 7's scene responsibilities.

A reported WebGL or photograph decoding error is displayed as an actionable external alert with Reload diary. A new error exits cinema mode, stops playback and closes notes so it cannot disappear behind hidden chrome.

## Executed integration checks

`pnpm check` returned exit code 0. `pnpm build:static` returned exit code 0. Build logs are `/tmp/livingdiary-agent9-evidence/typecheck.log` and `/tmp/livingdiary-agent9-evidence/build.log`.

Vite warns that the existing platform-config script is not a module. It also warns about the approximately 935 kB minified application chunk, which includes Three.js. These warnings do not block the static build. No TypeScript defect remained in Agent 9's integration.

A separate real Chromium production smoke script exercises the actual Home route and controls. Its evidence directory is `/tmp/livingdiary-agent9-evidence/`. This is an integration check, not the independent critic's full-film approval. The completed smoke outcome is recorded below.

## Editorial corrections still pending

The director approved two cleaner same-sequence source replacements: Niagara-on-the-Lake's last left photo becomes `20261011_171806.jpg`, and Bala's first left photo becomes `20261016_134219.jpg`. Toronto's scenic middle beat is removed. The inspected Story snapshot still contains the earlier sources and all three Toronto beats. Story/parent owns these edits; Agent 9 did not modify another specialist's module.

The approved corrected sequence has 11 beats and 22 unique original photographs. The current data-driven player also supports the inspected 12-beat/24-photo snapshot without hard-coding chapter lengths. Further original-photo chapters may be added to `chapters.ts` after date/stop verification and curation. The wider trip is unfinished; no invented fifth chapter or concluding memory was added.

The newest engine assignment uses 7.8-second beats and 0.78-second photo dissolves. Some Director/Story/Art documentation still gives the prior eight-second/1.2-second schedule. The engine handoff explains its remap. Parent/Director should lock one final documented timing before approval.

## Independent film review and limitations

Agent 8's independent continuous runtime review is outstanding at this integration handoff. Required review includes full cover opening, multiple complete photo beats with unchanged resting-page identities, a complete two-sided photographed curl, reverse turn, all four destinations and the partly open unfinished ending. Sound needs audible start/pause/fade review. Fullscreen, portrait layout and live reduced motion also need independent assessment.

Engineering already notes that the most highly lifted free page edge can extend beyond the letterbox during a curl, although the underlying book fits. Agent 9 preserves the engine framing and records this for the critic; it does not label the animation defect-free from a screenshot.

The player contains original-photo derivatives only. No checklist imagery/captions, stock scenery, generated family faces, fabricated memories or film paragraphs were introduced. Source originals and existing specialist outputs remain intact. The pre-integration Home and global CSS copies are at `/tmp/livingdiary-agent9-backup/`.

## Production smoke outcome

The Chromium integration smoke run completed with exit code 0 and zero page errors. It loaded all 24 selected photos in the inspected Story snapshot and observed the actual physical closed/opening/holding phases. Paused opening samples kept identical phase, elapsed progress and cover rotation. Keyboard mute changed the real UI state. Next reached chapter 1; selecting chapter 3 queued and completed the intervening physical turns. Chapter notes displayed explicit provisional metadata. Cinema hid ordinary controls, and the native fullscreen element was successfully entered.

Recorded layouts at 1440 × 900, 390 × 844 and 844 × 390 retained a 16:9 film stage without horizontal or vertical document overflow. The portrait rotate suggestion was visible. The actual closed-book, open-spread, chapter-drawer, cinema and phone screenshots were inspected by Production Manager. Measurements and state samples are in `smoke.json`; screenshots are in the same evidence directory. No soundtrack audition, continuous all-chapter critic review or final PASS is inferred from these integration checks.

Separate Chromium contexts confirmed that the real scene reads the reduced-motion preference and reaches the photographed holding spread in that mode. A deliberately unavailable WebGL context produced the actionable visible device/browser alert and Reload diary button. These measurements are in `accessibility-failure-smoke.json`, with a captured failure screen beside it.

Independent runtime QA remains pending.
