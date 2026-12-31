# Technical architecture — physical family photobook

Agent 7 implements `client/src/diary/BookScene.tsx`. The scene uses the existing Story, Art, Motion and Audio modules without taking ownership of their source files. It is a real Three.js book, not a set of DOM slides.

## React integration contract

```tsx
import BookScene, {
  type BookSceneHandle,
  type BookSceneState,
} from "@/diary/BookScene";

const book = useRef<BookSceneHandle>(null);
const [playing, setPlaying] = useState(false);
const [muted, setMuted] = useState(false);
const [state, setState] = useState<BookSceneState>({
  phase: "closed", chapter: 0, beat: 0, progress: 0, ready: false,
});

function start() {
  setPlaying(true);
  book.current?.start(); // Invoke synchronously inside the click for audio.
}
function replay() {
  setPlaying(true);
  book.current?.replay();
}

// Parent must give this wrapper a concrete size, preferably aspect-ratio: 16/9.
<div className="film-stage">
  <BookScene ref={book} playing={playing} muted={muted} onState={setState} />
</div>
```

The component's exact props are `{playing: boolean, muted: boolean, onState: (state: BookSceneState) => void}`. The forwarded handle is `{start(): void, replay(): void, next(): void, previous(): void}`. No Home dependency or UI control is embedded in the film canvas.

| State field | Meaning |
| --- | --- |
| `phase: string` | `closed`, `opening`, `holding`, `turning`, `ending`, or `ended` |
| `chapter: number` | Zero-based outgoing/current chapter index; changes at the completed turn |
| `beat: number` | Zero-based current photo beat; resets to zero on chapter arrival |
| `progress: number` | Normalized progress of the current phase, 0…1; ended is 1 |
| `ready: boolean` | All selected original derivatives have decoded and the renderer exists |
| `error?: string` | Actionable photograph or WebGL failure for UI display outside the film |

Ordinary state callbacks run at most ten times per second. An initialization failure is reported immediately. Keep Start disabled until `ready`; never present a missing-photo scene as ready. A visible alert belongs outside the film. Use `chapters[state.chapter]` for the restrained external destination label. On `ended`, show an unfinished-note UI and Replay; preserve the final photographed spread. Fullscreen should target the 16:9 stage wrapper, retaining containment rather than stretching or clipping its canvas.

`playing=false` freezes opening, photo dissolve, hold, curl and ending. It also pauses the soundtrack immediately. Resume sets `playing=true`; the audio module retries playback in the resulting user activation. `muted` only changes the sound and never the timeline. Start and Replay additionally call native audio play synchronously in the imperative user action.

Next and Previous are **destination** commands, not photo commands. Commands are serialized in a bounded queue and execute at the next safe physical boundary. Repeated clicks never create overlapping leaves. While paused, commands remain queued until Resume, so navigation cannot silently move a paused sheet. For an immediate navigation interaction, Home may set `playing=true` in the same user action. At the journey edges, unavailable navigation is ignored. Previous uses the geometry module's actual reverse leaf path, not a jump or a second rotated rectangle.

## Camera, materials and geometry

The book is 8.8 units wide and 5.8 units high. Both resting pages are stable, positively wound PlaneGeometry meshes centered on the spine; the left geometry is translated into negative X, not negatively scaled. Both maps therefore remain readable. A restrained perspective camera sits on the +Z side with its Y position 16% of its Z distance and looks at the binding. ResizeObserver reframes the full spread and cover edges for the available stage; the camera and book transform never move during ordinary playback.

A thick linen hardcover rotates around the spine in three seconds. The right lower cover and layered cream page stack stay grounded. The left stack is hidden while the cover is closed and becomes visible as the hinged cover crosses its midpoint. Linen threads and restrained cover lettering are procedural material detail; all photographic content comes exclusively from the supplied originals.

The Motion module supplies the subdivided flexible leaf. Two separate meshes share its one deforming geometry: FrontSide uses the outgoing right page; BackSide uses the incoming left page. The back map has U repeat -1 and U offset 1, making it readable after the leaf lands on the left. On reverse navigation the back uses the outgoing left page and the front uses the destination right page. A narrow ribbon follows the moving free edge. Shadow maps and a restrained localized contact-shadow mesh accompany the lift.

All turn face maps are frozen for the entire curl. The outgoing resting spread remains in place. After halfway, the incoming under-page is revealed from the binding toward the outside using a narrow soft seam; it is fully revealed before settlement. At the completed boundary the same resting page meshes adopt the arriving chapter, and the turn leaf is retired. Meshes, geometry, materials and canvases are not replaced on a photo beat.

## One timeline

The exported pure `DiaryTimeline` owns all chapter/beat progression and queued navigation. It can be tested without WebGL or a browser. The render loop supplies a maximum 250 ms active delta, excludes hidden-tab time and supplies no elapsed time while paused. The larger cap prevents a slow software renderer from doubling the duration of an otherwise continuous phase.

| Phase | Engine timing |
| --- | --- |
| Physical opening | 3.0 s |
| One photo beat | 7.8 s, including its dissolve |
| Photo dissolve after beat zero | First 10% of beat, 0.78 s |
| Chapter curl | 1.6 s |
| Unfinished closing gesture | 3.0 s; rests open with the last photos |
| Reduced-motion opening/chapter change | 0.5 s, no lifted rotation |
| Reduced-motion ending | 0.8 s, no lifted rotation |

The newest engine assignment explicitly requests 7.8-second beats and roughly first-10%-beat dissolves, superseding the Director document's older eight-second/1.2-second example. The painter still uses its approved shared 15% progress interval; the engine remaps normalized progress so its unchanged painter completes the dissolve in the requested 10% interval. There is no page turn between photo beats. Beat counts are data-driven, including the Director's planned two-beat Toronto edit.

Reduced motion listens to the live OS preference. It keeps pages flat and uses engine-owned opaque-canvas blends with painter progress fixed at 0.5. The photo scale/pan therefore does not animate in this mode. A phase's normalized progress is preserved when the preference changes midplayback.

## Audio and resource ownership

One replaceable `createDiaryAudio()` controller serves the entire journey. Its source defaults to `/music.mp3`. Start fades to a quiet 0.28 volume; ending lowers it and then pauses at rest. Chapter navigation does not reconstruct or restart music. Replay reconstructs the controller and the full timeline so the soundtrack and cover return to the beginning together. The canvas does not depend on sound being available.

The renderer caps device pixel ratio at 1.5. Photo canvas uploads are capped at 20 fps except necessary phase-entry paints. The fixed physical pose and curl may render at display rate. Shadow maps use bounded resolution; texture mipmap generation is disabled for dynamic canvases. The component owns and disposes geometries, maps, materials, shadow targets, renderer, audio, observers, preference listeners and RAF on unmount. A WebGL loss reports an error instead of a white canvas success state.

## Runtime instrumentation and verification

`window.__diary` updates on the same <=10 Hz cadence as `onState`. It exposes phase, chapter, beat, progress, elapsed, readiness/error, playing, reducedMotion, decodedPhotos, turns, leafProgress, direction, queued, coverRotation, leafVisible, stable mesh UUIDs, camera/book positions and bounded boundary history. The console logs phase/chapter/beat boundary changes with resting-page UUIDs. Instrumentation is read-only; no production test seek API bypasses the timeline.

Use continuous runtime capture to inspect the complete cover opening, multiple photo beats on an unchanged spread, the full two-sided curl, subsequent destinations, reverse turn and unfinished ending. Compare paused samples to verify identical phase progress and cover/leaf pose. A screenshot or a geometry unit test does not certify motion or sound. Independent integrated-film QA remains the critic's responsibility.

## Specialist integration observations

The Director requires two specific source replacements and removal of Toronto's scenic middle beat. At the initial engineering read these edits had not yet been applied to `chapters.ts`; Story/parent owns those updates. The engine intentionally reads live chapter data rather than copying or editing the photographic selections.

## Executed engineering checks

`pnpm check` and `pnpm build:static` both completed successfully after scene implementation and the render-overhead correction. The existing platform config script produces Vite's non-module bundling warning. At this point Home still contains the parent's temporary placeholder, so the production manager must import the scene and rebuild the integrated UI.

A real Chromium harness imported the actual Vite scene module, mounted the forwarded-ref component and decoded all 24 photographs in the current Story snapshot. Eleven pure timeline assertions passed: exact three-second opening, beat changes without turns, chapter-only turning, zero-delta midturn freeze, destination settlement, serialized commands, actual reverse direction, reverse settlement, two-beat final-chapter ending, replay reset and reduced-motion chapter timing.

The same browser played the real cover opening, one complete photo beat and the following dissolve, a photographed chapter curl and the next destination, then a reverse leaf. Repeated paused opening and curled-leaf samples matched phase, chapter, beat, progress, elapsed, leaf progress and cover angle exactly. Resting page UUIDs matched across the two photo beats. The run recorded zero page errors and arrived at chapter one before reversing to chapter zero. A continuous WebM and sampled render images accompany its JSON at `/tmp/livingdiary-engine-evidence/`; the harness is `/tmp/livingdiary-engine-check.py`. These are engineering checks, not the independent critic's final film verdict.

The first software-rendered run was slow. The final implementation avoids repeated shadow/render passes on paused or closed poses, updates held-photo frames only at canvas cadence, and reserves full-rate physical rendering for cover/leaf gestures. Shadow maps are 1024 square. The final fixed 24-degree camera frames the resting spread from approximately `[0, 2.42, 15.10]` in a 16:9 stage.

At the close framing, a highly lifted paper edge can extend past the letterbox during a curl; the underlying book remains fully framed. The critic should inspect the full motion and source-photo edges rather than accept a selected endpoint screenshot. Sound was muted in the harness and has not been auditioned by engineering. Independent QA still needs the integrated Home controls, fullscreen, narrow stage, live reduced-motion preference, all four complete destinations and ending.
