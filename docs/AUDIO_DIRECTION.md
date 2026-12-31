# Audio direction — living family diary

## The supplied soundtrack

Use the existing soft piano-and-strings instrumental at `client/public/music.mp3`, served as `/music.mp3`. The supplied track was generated earlier in this project; this rebuild generated no new audio. Suno was previously proposed, but was not used for this asset. No license or clearance claim is made here.

Local `ffprobe` inspection confirms MP3, stereo, 44.1 kHz and a duration of 158.432583 seconds, rounded to 158.43 seconds. Loudness has **not** been measured. The initial media-element volume of `0.28` is a playback setting, not a measured LUFS level or a mastering result. The piano-and-strings description comes from the supplied asset brief, not a new listening assessment.

**Record 0 — adaptable soundtrack loop:** a single looping soundtrack continues across chapters. Adding more chapters requires no new audio cue map. Chapter navigation does not restart the music. The existing file remains untouched. Native MP3 looping is implemented; the loop seam has not yet been assessed by listening.

## Sound beneath the photographs

Keep the instrumental quiet and continuous beneath the photo-first book. Do not add page-flip sound effects, travel noises, voices, dramatic impacts or chapter stingers. Destination changes remain visual events. Opening and unfinished closing may use gentle volume fades; individual photographs need no audio cues.

The implemented controller starts at `0.28`. A 1,200 ms opening fade from silence to `0.28` is a reasonable integration setting. For the unfinished closing, fade to silence over 1,200–1,600 ms while the visual timeline is still running, then pause. These are editable direction settings, not measured listening results.

## Implemented controller

`client/src/diary/audio.ts` exports `createDiaryAudio(src = "/music.mp3")` with precisely these operations:

| Operation | Implemented behavior |
| --- | --- |
| `play(): Promise<void>` | Invokes native playback synchronously when called. Requires transient user activation where the browser exposes it. Consumes native rejection, logs a warning, and allows a later gesture to retry. Never starts at construction. |
| `pause(): void` | Pauses immediately, retains media `currentTime`, cancels active RAF work and freezes any unfinished fade. |
| `setMuted(boolean): void` | Sets native mute without seeking or changing the stored volume envelope. |
| `fadeTo(volume, durationMs): void` | Replaces the prior fade, uses a smoothstep RAF envelope and clamps finite volume to 0–1. Zero/negative/nonfinite duration applies the volume immediately. Nonfinite volume is ignored. |
| `dispose(): void` | Idempotently cancels RAF, invalidates pending playback, removes listeners, pauses and clears the source/decoder resources. |

There is one detached HTML audio element per controller, with `loop = true`, `preload = "metadata"` and initial volume `0.28`. No Web Audio context, additional media element or hidden autoplay retry is created. While paused, a timed fade waits; successful resume continues its remaining duration. Buffering/seeking does not consume fade time. Fade-to-zero changes volume only; it does not pause or seek the soundtrack.

Playback rejection resolves the controller promise after handling the failure. Promise completion is therefore not proof that sound is audible. The visual film can continue silently, and the user can retry from Start/Resume. Calling `play()` outside a gesture intentionally does not bypass the activation gate.

## Engineer handoff

Construct one controller in the browser scene lifecycle, not at module scope or during server rendering. Keep it for the entire diary session and call `dispose()` on unmount. Connect the existing Start/Resume button directly to `play()` through the scene's user-action path. Do not delay the initial call behind asset loading, a timer, or an awaited operation; browser gesture permission can expire. A play attempt from the mount effect alone must not start music.

For an opening fade, call `fadeTo(0, 0)`, then `play()` in the Start action, then `fadeTo(0.28, 1200)`. The timed fade waits if playback has not yet begun. An ordinary Resume should call `play()` without resetting the volume or reapplying the opening fade.

The same Pause action must freeze the visual timeline and call `pause()` immediately, including during a chapter curl. Do not delay Pause for an audio fade: that would let the music continue after the visual freeze. Mute leaves both timelines running. Maintain one continuous soundtrack through Next/Previous unless the film is already paused.

For a fresh Replay that must also restart music at zero, dispose and recreate the controller in the Replay user action. The public contract intentionally has no seeking operation. Replace the soundtrack by supplying a new URL to `createDiaryAudio` or replacing `client/public/music.mp3`; no chapter or geometry changes are required.

## Verification and remaining listening work

The module passed isolated strict TypeScript compilation. A deterministic mocked-media harness checked single-element construction, no construction-time play, gesture refusal, handled native rejection, successful retry, frozen `currentTime`, pause/resume during a fade, replacement/clamping of fades, buffering freeze, mute preservation, cleanup and disposal while native play was pending. Commands were run with `/home/ubuntu/livingdiary` as the working directory. The temporary test harness is `/tmp/livingdiary-audio6-test.mjs`.

These are controller tests, not audible end-to-end QA. Integrated QA still needs to listen at normal device volume, verify Start/Resume and Pause with the rendered book, test mute, check the 158.43-second loop seam, and test the target mobile browser. Some mobile browsers limit media-element volume control; actual fade audibility must be checked there. Loudness measurement and any resulting mastering adjustment remain unfinished. No soundtrack quality PASS is claimed.
