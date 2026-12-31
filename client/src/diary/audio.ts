export interface DiaryAudio {
  play(): Promise<void>;
  pause(): void;
  setMuted(muted: boolean): void;
  fadeTo(volume: number, durationMs: number): void;
  dispose(): void;
}

interface VolumeFade {
  from: number;
  to: number;
  duration: number;
  elapsed: number;
  lastTimestamp: number | null;
}

/**
 * One replaceable soundtrack. Construct in a browser effect, never during SSR.
 * Call play() from an explicit Start/Resume user action; nothing here autoplays.
 * Playback rejection is consumed: the film may continue silently and retry on
 * the next user action. Pause retains currentTime and freezes a pending fade.
 */
export function createDiaryAudio(src = "/music.mp3"): DiaryAudio {
  const audio = document.createElement("audio");
  audio.preload = "metadata";
  audio.loop = true;
  audio.volume = 0.28;
  audio.src = src;

  let disposed = false;
  let wantsPlayback = false;
  let requestVersion = 0;
  let pendingPlay: Promise<void> | null = null;
  let frame: number | null = null;
  let fade: VolumeFade | null = null;

  function cancelFrame(): void {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    if (fade) fade.lastTimestamp = null;
  }

  function scheduleFade(): void {
    if (disposed || !fade || audio.paused || frame !== null) return;
    frame = requestAnimationFrame(advanceFade);
  }

  function advanceFade(timestamp: number): void {
    frame = null;
    if (disposed || !fade || audio.paused) return;

    // Buffering/seeking must not consume the fade while the music is stopped.
    if (audio.readyState < 2 || audio.seeking) {
      fade.lastTimestamp = null;
      scheduleFade();
      return;
    }

    if (fade.lastTimestamp !== null) {
      fade.elapsed += Math.max(0, timestamp - fade.lastTimestamp);
    }
    fade.lastTimestamp = timestamp;
    const progress = Math.min(1, fade.elapsed / fade.duration);
    const eased = progress * progress * (3 - 2 * progress);
    audio.volume = fade.from + (fade.to - fade.from) * eased;

    if (progress >= 1) {
      audio.volume = fade.to;
      fade = null;
    } else {
      scheduleFade();
    }
  }

  // Native controls/browser interruption can pause the element too.
  function onPause(): void {
    cancelFrame();
  }
  audio.addEventListener("pause", onPause);

  function play(): Promise<void> {
    if (disposed) return Promise.resolve();
    if (pendingPlay) return pendingPlay;
    if (!audio.paused) {
      scheduleFade();
      return Promise.resolve();
    }

    // Where available, refuse timer/mount-driven playback, even if browser
    // autoplay policy would permit it. Effects following a click are still
    // within transient activation. Older browsers enforce their own policy.
    const activation = navigator.userActivation;
    if (activation && !activation.isActive) {
      console.warn("Diary audio needs a Start or Resume user gesture; continuing silently.");
      return Promise.resolve();
    }

    wantsPlayback = true;
    const version = ++requestVersion;
    // Invoke play synchronously, before an await can lose user activation.
    let result: Promise<void>;
    try {
      result = Promise.resolve(audio.play());
    } catch (error) {
      wantsPlayback = false;
      console.warn("Diary soundtrack could not start; retry with the next user gesture.", error);
      return Promise.resolve();
    }

    const attempt = result
      .then(() => {
        if (disposed || !wantsPlayback) {
          audio.pause();
          return;
        }
        if (version === requestVersion) scheduleFade();
      })
      .catch((error: unknown) => {
        // pause()/dispose() intentionally invalidate pending play promises.
        if (disposed || version !== requestVersion) return;
        wantsPlayback = false;
        cancelFrame();
        audio.pause();
        console.warn("Diary soundtrack unavailable; continuing silently. Retry with Start or Resume.", error);
      })
      .finally(() => {
        if (pendingPlay === attempt) pendingPlay = null;
      });
    pendingPlay = attempt;
    return attempt;
  }

  function pause(): void {
    if (disposed) return;
    wantsPlayback = false;
    requestVersion += 1;
    pendingPlay = null;
    cancelFrame();
    audio.pause();
    // Do not seek, reset volume, or fade before pausing: freeze immediately.
  }

  function setMuted(muted: boolean): void {
    if (!disposed) audio.muted = muted;
    // Muting never changes the timeline or the underlying volume envelope.
  }

  function fadeTo(volume: number, durationMs: number): void {
    if (disposed || !Number.isFinite(volume)) return;
    const target = Math.max(0, Math.min(1, volume));
    cancelFrame();
    fade = null;
    if (!Number.isFinite(durationMs) || durationMs <= 0 || target === audio.volume) {
      audio.volume = target;
      return;
    }
    fade = {
      from: audio.volume,
      to: target,
      duration: durationMs,
      elapsed: 0,
      lastTimestamp: null,
    };
    // While paused the fade waits. play() resumes its remaining duration.
    scheduleFade();
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    wantsPlayback = false;
    requestVersion += 1;
    pendingPlay = null;
    cancelFrame();
    fade = null;
    audio.removeEventListener("pause", onPause);
    audio.pause();
    audio.removeAttribute("src");
    // Release the decoder/network resource. Any in-flight rejection is caught.
    audio.load();
  }

  return { play, pause, setMuted, fadeTo, dispose };
}
