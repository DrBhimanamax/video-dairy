import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Expand,
  Eye,
  EyeOff,
  List,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import BookScene, {
  type BookSceneHandle,
  type BookSceneState,
} from "@/diary/BookScene";
import { chapters } from "@/diary/chapters";
import "@/diary/diary.css";

const initialState: BookSceneState = {
  phase: "closed",
  chapter: 0,
  beat: 0,
  progress: 0,
  ready: false,
};

/** The UI never advances the film clock or replaces book textures. The scene
 * owns all motion and sound; selectors queue destination-only physical turns. */
export default function Home() {
  const book = useRef<BookSceneHandle>(null);
  const shell = useRef<HTMLElement>(null);
  const [state, setState] = useState<BookSceneState>(initialState);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cinema, setCinema] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenNotice, setFullscreenNotice] = useState("");
  const [pendingChapter, setPendingChapter] = useState<number | null>(null);
  const chapter = chapters[state.chapter] || chapters[0];
  const ended = state.phase === "ended";
  const busy = state.phase === "opening" || state.phase === "turning" || pendingChapter !== null;
  const canNavigate = started && state.ready && !state.error && !busy;

  const start = useCallback(() => {
    if (!state.ready || state.error) return;
    setStarted(true);
    setPlaying(true);
    // Remain in the native click/keydown gesture: this handle starts music.
    book.current?.start();
  }, [state.ready, state.error]);

  const replay = useCallback(() => {
    if (!state.ready || state.error) return;
    setPendingChapter(null);
    setPlaying(true);
    book.current?.replay();
  }, [state.ready, state.error]);

  const togglePlayback = useCallback(() => {
    if (!started) start();
    else if (ended) replay();
    else if (!state.error) setPlaying(value => !value);
  }, [started, start, ended, replay, state.error]);

  const navigateTo = useCallback((target: number) => {
    if (!canNavigate || target < 0 || target >= chapters.length || target === state.chapter) return;
    setPendingChapter(target);
    setPlaying(true);
    // The contract deliberately has no seek API. Every intervening chapter
    // boundary must pass through its genuine two-sided leaf animation.
    const delta = target - state.chapter;
    for (let step = 0; step < Math.abs(delta); step++) {
      if (delta > 0) book.current?.next();
      else book.current?.previous();
    }
  }, [canNavigate, state.chapter]);

  useEffect(() => {
    if (pendingChapter === state.chapter && state.phase === "holding") setPendingChapter(null);
  }, [pendingChapter, state.chapter, state.phase]);

  useEffect(() => {
    if (state.error) { setCinema(false); setPlaying(false); setDrawer(false); }
  }, [state.error]);

  const toggleFullscreen = useCallback(async () => {
    setFullscreenNotice("");
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (shell.current?.requestFullscreen) await shell.current.requestFullscreen();
      else setFullscreenNotice("Fullscreen is unavailable here. Cinema mode keeps the diary uncluttered.");
    } catch {
      setFullscreenNotice("This browser did not allow fullscreen. Try cinema mode instead.");
    }
  }, []);

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === shell.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Family travel diary — Canada & USA, 2026";
    return () => { document.title = previousTitle; };
  }, []);

  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.altKey || event.ctrlKey || event.metaKey || target?.isContentEditable ||
          target?.closest("input, textarea, select, [role='textbox']")) return;
      if (event.code === "Space" && !target?.closest("button, a")) {
        event.preventDefault();
        togglePlayback();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        navigateTo(state.chapter + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigateTo(state.chapter - 1);
      } else if (event.key.toLowerCase() === "m") {
        event.preventDefault();
        setMuted(value => !value);
      } else if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        void toggleFullscreen();
      } else if (event.key.toLowerCase() === "c" && started) {
        event.preventDefault();
        setDrawer(false);
        setCinema(value => !value);
      } else if (event.key === "Escape") {
        setDrawer(false);
        setCinema(false);
      }
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [togglePlayback, navigateTo, state.chapter, toggleFullscreen, started]);

  const chapterProgress = state.phase === "holding"
    ? (state.beat + state.progress) / Math.max(1, chapter?.beats.length || 1)
    : state.phase === "turning" || state.phase === "ending" || ended ? 1 : 0;
  const overallProgress = (state.chapter + chapterProgress) / Math.max(1, chapters.length);
  const status = pendingChapter !== null
    ? `Turning to ${chapters[pendingChapter].title}`
    : ended ? "This edition rests here"
    : state.phase === "opening" ? "Opening the diary"
    : state.phase === "turning" ? "Turning the page"
    : state.phase === "ending" ? "To be continued"
    : playing ? "" : "Paused";

  return (
    <main ref={shell} className={`diary-shell${cinema ? " diary-shell--cinema" : ""}`}
      aria-label="Family travel diary player">
      <header className="diary-header" hidden={cinema}>
        <h1>Family travel diary</h1>
        <p>Canada &amp; USA <span aria-hidden="true">/</span> 2026</p>
      </header>

      {started && (
        <button className="diary-cinema-button" type="button"
          aria-label={cinema ? "Show player controls" : "Hide controls — cinema mode"}
          title={cinema ? "Show controls (C)" : "Cinema mode (C)"}
          aria-pressed={cinema}
          onClick={() => { setDrawer(false); setCinema(value => !value); }}>
          {cinema ? <Eye size={17} /> : <EyeOff size={17} />}
          <span>{cinema ? "Show controls" : "Cinema"}</span>
        </button>
      )}

      <section className="diary-stage-region" aria-label="Photobook stage">
        <div className="diary-film-stage" data-film-stage="true" aria-busy={!state.ready && !state.error}>
          <BookScene ref={book} playing={playing} muted={muted} onState={setState} />
        </div>
      </section>

      <div className="diary-chrome" hidden={cinema}>
        {state.error ? (
          <div className="diary-error" role="alert">
            <p>{state.error}</p>
            <button className="diary-text-button" type="button" onClick={() => window.location.reload()}>
              Reload diary
            </button>
          </div>
        ) : !started ? (
          <div className="diary-start-prompt">
            <button className="diary-open-button" type="button" onClick={start} disabled={!state.ready}>
              {state.ready ? "Open diary" : "Preparing photographs…"}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <p role="status">{state.ready ? "Original photographs. A quiet moment to begin." : "Loading the original family photographs"}</p>
          </div>
        ) : (
          <footer className="diary-player-footer">
            <div className="diary-progress-heading">
              <p><span className="diary-chapter-number">{String(state.chapter + 1).padStart(2, "0")}</span>
                <span className="diary-current-chapter">{chapter?.title}</span>
                <span className="diary-current-date">{chapter?.date}</span></p>
              <span className="diary-phase-status" role="status" aria-live="polite">{status}</span>
            </div>
            <div className="diary-progress" role="progressbar" aria-label="Diary progress"
              aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(overallProgress * 100)}
              aria-valuetext={`${chapter?.title}, ${chapter?.date}`}>
              {chapters.map((item, index) => (
                <span className="diary-progress-track" key={item.id}>
                  <span style={{ transform: `scaleX(${index < state.chapter ? 1 : index === state.chapter ? chapterProgress : 0})` }} />
                </span>
              ))}
            </div>
            <nav className="diary-controls" aria-label="Film controls">
              <div className="diary-transport">
                <button type="button" className="diary-icon-button" aria-label="Previous chapter" title="Previous chapter (←)"
                  disabled={!canNavigate || state.chapter === 0} onClick={() => navigateTo(state.chapter - 1)}>
                  <ArrowLeft size={18} />
                </button>
                <button type="button" className="diary-play-button" onClick={togglePlayback}
                  aria-label={ended ? "Replay diary" : playing ? "Pause diary" : "Play diary"}
                  title={ended ? "Replay (Space)" : playing ? "Pause (Space)" : "Play (Space)"}>
                  {ended ? <RotateCcw size={17} /> : playing ? <Pause size={17} /> : <Play size={17} />}
                  <span>{ended ? "Replay" : playing ? "Pause" : "Play"}</span>
                </button>
                <button type="button" className="diary-icon-button" aria-label="Next chapter" title="Next chapter (→)"
                  disabled={!canNavigate || state.chapter === chapters.length - 1} onClick={() => navigateTo(state.chapter + 1)}>
                  <ArrowRight size={18} />
                </button>
              </div>
              <div className="diary-selector-wrap">
                <label className="diary-sr-only" htmlFor="diary-chapter-select">Select chapter</label>
                <select id="diary-chapter-select" value={pendingChapter ?? state.chapter} disabled={!canNavigate}
                  onChange={event => navigateTo(Number(event.target.value))}>
                  {chapters.map((item, index) => <option key={item.id} value={index}>{item.title}</option>)}
                </select>
                <ChevronDown size={13} aria-hidden="true" />
              </div>
              <div className="diary-utility-controls">
                <button type="button" className="diary-icon-button" onClick={() => setMuted(value => !value)}
                  aria-label={muted ? "Unmute soundtrack" : "Mute soundtrack"} aria-pressed={muted}
                  title={muted ? "Sound off (M)" : "Sound on (M)"}>
                  {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <button type="button" className="diary-icon-button" onClick={() => void toggleFullscreen()}
                  aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} title="Fullscreen (F)">
                  {fullscreen ? <Minimize size={17} /> : <Expand size={17} />}
                </button>
                <button type="button" className="diary-icon-button" onClick={() => setDrawer(value => !value)}
                  aria-label={drawer ? "Close chapter notes" : "Open chapter notes"} aria-expanded={drawer}
                  aria-controls="diary-chapter-drawer" title="Chapters & edition notes">
                  <List size={19} />
                </button>
              </div>
            </nav>
            {ended && <p className="diary-unfinished-note">To be continued — more of the journey remains to be edited.</p>}
          </footer>
        )}
        <p className="diary-rotate-note">Turn your device sideways for a larger view of both pages.</p>
        {fullscreenNotice && <p className="diary-browser-notice" role="status">{fullscreenNotice}</p>}
      </div>

      {drawer && !cinema && (
        <aside id="diary-chapter-drawer" className="diary-chapter-drawer" aria-label="Chapter notes">
          <div className="diary-drawer-heading">
            <h2>Inside the diary</h2>
            <button type="button" className="diary-icon-button" aria-label="Close chapter notes" onClick={() => setDrawer(false)}>
              <X size={16} />
            </button>
          </div>
          <ol>
            {chapters.map((item, index) => (
              <li key={item.id}>
                <button type="button" onClick={() => { navigateTo(index); setDrawer(false); }}
                  disabled={!canNavigate || index === state.chapter} aria-current={index === state.chapter ? "true" : undefined}>
                  <span className="diary-drawer-index">{String(index + 1).padStart(2, "0")}</span>
                  <span>{item.title}<small>{item.date}</small></span>
                  {index !== state.chapter && <ArrowRight size={14} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ol>
          <p className="diary-edition-note">This edition contains {chapters.length} chapters. Further Canada &amp; USA stops can be added as the original photographs are dated and curated.</p>
          <p className="diary-metadata-note">Provisional chapter metadata: stop/date labels follow the supplied trip associations. Source capture timestamps set photo order; exact locations and time zones remain unconfirmed. No memories or captions have been invented.</p>
          <p className="diary-keyboard-note">Space play / pause · ← → chapters · M sound · F fullscreen · C cinema</p>
        </aside>
      )}
      {cinema && <span className="diary-sr-only" role="status">Cinema mode. Press C or Escape to show controls.</span>}
    </main>
  );
}
