import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { chapters, getDiaryPhotos } from "./chapters";
import { createPageCanvas, paintPage } from "./pagePainter";
import { createLeafGeometry, updateLeafGeometry, type LeafDirection } from "./bookGeometry";
import { createDiaryAudio, type DiaryAudio } from "./audio";

export interface BookSceneState {
  phase: string;
  chapter: number;
  beat: number;
  progress: number;
  ready: boolean;
  error?: string;
}
export interface BookSceneHandle {
  start(): void;
  replay(): void;
  next(): void;
  previous(): void;
}
export interface BookSceneProps {
  playing: boolean;
  muted: boolean;
  onState: (state: BookSceneState) => void;
}
export type DiaryPhase = "closed" | "opening" | "holding" | "turning" | "ending" | "ended";
export const BOOK_TIMING = Object.freeze({ opening: 3, beat: 7.8, turn: 1.6, ending: 3, dissolveFraction: 0.1 });
const WIDTH = 4.4;
const HEIGHT = 5.8;
const PAGE_Z = 0.065;
const LEAF_Z = PAGE_Z + 0.028;
// Camera dollies out by this factor at the peak of opening/turning so the
// swinging free edge stays inside the stage; held poses use base distance.
const DOLLY_FACTOR = 1.38;
let baseDistance = 34;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p); };

type Turn = { from: number; to: number; direction: LeafDirection; beat: number; photoProgress: number };

/** Pure, deterministic timeline. No wall clock or animation side effects.
 * Commands are destination-only and are drained at safe physical boundaries.
 * tick(0) is exactly inert, so all phases can be paused, including a curled leaf.
 */
export class DiaryTimeline {
  phase: DiaryPhase = "closed";
  chapter = 0;
  beat = 0;
  elapsed = 0;
  turns = 0;
  turn: Turn | null = null;
  private queue: LeafDirection[] = [];
  constructor(readonly beatCounts: readonly number[], public reducedMotion = false) {}
  get duration(): number {
    if (this.phase === "opening") return this.reducedMotion ? 0.5 : BOOK_TIMING.opening;
    if (this.phase === "holding") return BOOK_TIMING.beat;
    if (this.phase === "turning") return this.reducedMotion ? 0.5 : BOOK_TIMING.turn;
    if (this.phase === "ending") return this.reducedMotion ? 0.8 : BOOK_TIMING.ending;
    return 1;
  }
  get progress(): number { return this.phase === "ended" ? 1 : clamp(this.elapsed / this.duration); }
  get queued(): number { return this.queue.length; }
  start(): void {
    if (this.phase === "closed" && this.beatCounts.length) { this.phase = "opening"; this.elapsed = 0; }
  }
  replay(): void {
    this.phase = "closed"; this.chapter = 0; this.beat = 0; this.elapsed = 0;
    this.turns = 0; this.turn = null; this.queue = []; this.start();
  }
  navigate(direction: LeafDirection): void {
    if (this.phase === "closed" || this.queue.length >= 8) return;
    this.queue.push(direction);
  }
  private startTurn(to: number): void {
    this.turn = { from: this.chapter, to, direction: to > this.chapter ? 1 : -1,
      beat: this.beat, photoProgress: this.phase === "holding" ? this.progress : 1 };
    this.phase = "turning"; this.elapsed = 0; this.turns += 1;
  }
  private drain(): void {
    while (this.queue.length && (this.phase === "holding" || this.phase === "ended" || this.phase === "ending")) {
      const direction = this.queue.shift()!;
      const to = this.chapter + direction;
      if (to >= 0 && to < this.beatCounts.length) { this.startTurn(to); break; }
    }
  }
  tick(seconds: number): void {
    if (!Number.isFinite(seconds) || seconds <= 0 || this.phase === "closed") return;
    this.drain();
    let remaining = seconds;
    // Also supports deterministic long ticks in tests; RAF passes at most 100ms.
    for (let guard = 0; remaining > 0 && guard < 10000; guard++) {
      if (this.phase === "ended") break;
      const consumed = Math.min(remaining, Math.max(0, this.duration - this.elapsed));
      this.elapsed += consumed;
      remaining -= consumed;
      if (this.elapsed + 1e-8 < this.duration) break;
      this.elapsed = 0;
      if (this.phase === "opening") { this.phase = "holding"; }
      else if (this.phase === "holding") {
        if (this.beat + 1 < (this.beatCounts[this.chapter] || 1)) this.beat++;
        else if (this.chapter + 1 < this.beatCounts.length) { this.elapsed = BOOK_TIMING.beat; this.startTurn(this.chapter + 1); }
        else { this.phase = "ending"; }
      } else if (this.phase === "turning") {
        this.chapter = this.turn!.to; this.beat = 0; this.turn = null; this.phase = "holding";
      } else if (this.phase === "ending") { this.phase = "ended"; }
      this.drain();
    }
  }
}

interface DebugRecord extends BookSceneState {
  playing: boolean;
  reducedMotion: boolean;
  turns: number;
  leafProgress: number;
  direction: number;
  queued: number;
  elapsed: number;
  meshIds: { left: string; right: string; leafFront: string; leafBack: string; cover: string };
  camera: number[];
  book: number[];
  coverRotation: number;
  leafVisible: boolean;
  decodedPhotos: number;
  frame: number;
  history: Array<{ phase: string; chapter: number; beat: number; turns: number; at: number }>;
}
// Avoid a global interface contract collision with the independently owned UI.
type DebugWindow = Window & { __diary?: DebugRecord };

function pageTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

/** Deterministic linen, not a photographic substitute. Tiny lettering on the
 * actual hard cover is the only opening artwork; it stays part of the object.
 */
function linenCanvas(lettering: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = 768; c.height = 1024;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#bba386"; ctx.fillRect(0, 0, c.width, c.height);
  for (let x = 0; x < c.width; x += 3) {
    ctx.strokeStyle = x % 9 === 0 ? "rgba(255,244,214,.12)" : "rgba(82,60,38,.045)";
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke();
  }
  for (let y = 0; y < c.height; y += 3) {
    ctx.strokeStyle = y % 12 === 0 ? "rgba(255,244,214,.105)" : "rgba(82,60,38,.045)";
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(81,57,36,.18)"; ctx.lineWidth = 2; ctx.strokeRect(24, 24, c.width - 48, c.height - 48);
  if (lettering) {
    ctx.textAlign = "center"; ctx.fillStyle = "#504332";
    ctx.font = "29px Georgia, serif"; ctx.fillText("Family travel diary", c.width / 2, 428);
    ctx.font = "16px Georgia, serif"; ctx.fillText("Canada · USA  /  2026", c.width / 2, 470);
    ctx.fillStyle = "rgba(76,58,35,.35)"; ctx.fillRect(c.width / 2 - 25, 510, 50, 1);
  }
  return c;
}

function edgeCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const ctx = c.getContext("2d")!; ctx.fillStyle = "#e7dfce"; ctx.fillRect(0, 0, 128, 128);
  for (let y = 1; y < 128; y += 6) { ctx.fillStyle = "rgba(128,108,77,.2)"; ctx.fillRect(0, y, 128, 1); }
  return c;
}

/** Painter's approved 15% dissolve is remapped to the newest requested 10%
 * beat timing without changing specialist code or the physical page layout. */
function painterProgress(progress: number): number {
  return progress < 0.1 ? progress * 1.5 : 0.15 + (progress - 0.1) * (0.85 / 0.9);
}

function blendCanvas(target: HTMLCanvasElement, a: HTMLCanvasElement, b: HTMLCanvasElement, alpha: number): void {
  const ctx = target.getContext("2d")!;
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.drawImage(a, 0, 0);
  ctx.globalAlpha = clamp(alpha); ctx.drawImage(b, 0, 0); ctx.globalAlpha = 1;
}

const BookScene = forwardRef<BookSceneHandle, BookSceneProps>(function BookScene(props, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props); propsRef.current = props;
  const runtimeRef = useRef<{ start(): void; replay(): void; next(): void; previous(): void; syncAudio(): void } | null>(null);
  useImperativeHandle(ref, () => ({
    start: () => runtimeRef.current?.start(), replay: () => runtimeRef.current?.replay(),
    next: () => runtimeRef.current?.next(), previous: () => runtimeRef.current?.previous(),
  }), []);
  useEffect(() => { runtimeRef.current?.syncAudio(); }, [props.playing, props.muted]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let ready = false;
    let error: string | undefined;
    let frame = 0;
    let raf = 0;
    let lastTimestamp: number | null = null;
    let lastPaint = -Infinity;
    let lastState = -Infinity;
    let paintDirty = true;
    let renderDirty = true;
    let lastVisualKey = "";
    let lastPhaseKey = "";
    let frozenTurn: Turn | null = null;
    const history: DebugRecord["history"] = [];
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timeline = new DiaryTimeline(chapters.map(chapter => chapter.beats.length), preference.matches);
    const images = new Map<string, HTMLImageElement>();
    let audio: DiaryAudio | null = null;
    let renderer: THREE.WebGLRenderer;

    const publishFailure = (message: string) => {
      error = message;
      propsRef.current.onState({ phase: timeline.phase, chapter: timeline.chapter, beat: timeline.beat,
        progress: timeline.progress, ready: false, error: message });
    };
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      host.style.background = "#e7ddcc";
      publishFailure("This device could not create the 3D photobook. Please enable WebGL or try another browser.");
      return () => { disposed = true; };
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.setClearColor("#e7dfd2", 1);
    renderer.domElement.setAttribute("aria-label", "Dimensional family photobook with original photographs on both pages");
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;object-fit:contain;";
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#e7dfd2");
    const camera = new THREE.PerspectiveCamera(24, 16 / 9, 0.1, 80);
    const book = new THREE.Group(); book.name = "Fixed physical family album"; scene.add(book);
    const resources: Array<{ dispose(): void }> = [];
    const keep = <T extends { dispose(): void }>(r: T): T => { resources.push(r); return r; };
    const standard = (parameters: THREE.MeshStandardMaterialParameters) => keep(new THREE.MeshStandardMaterial(parameters));
    const box = (w: number, h: number, d: number, material: THREE.Material | THREE.Material[]) => {
      const mesh = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), material);
      mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
    };
    scene.add(new THREE.HemisphereLight("#fff8e9", "#b4a28a", 2.25));
    const key = new THREE.DirectionalLight("#fff8ee", 3.0);
    key.position.set(-4.8, 7.5, 11); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 0.5, far: 30 });
    key.shadow.bias = -0.0003; key.shadow.normalBias = 0.012;
    key.shadow.radius = 3; scene.add(key);
    const fill = new THREE.DirectionalLight("#eee9dd", 0.65); fill.position.set(5, -2, 6); scene.add(fill);
    const table = new THREE.Mesh(keep(new THREE.PlaneGeometry(150, 150)), standard({ color: "#e3dacb", roughness: 1 }));
    table.position.z = -0.425; table.receiveShadow = true; scene.add(table);

    const linen = keep(pageTexture(linenCanvas(false)));
    const titleLinen = keep(pageTexture(linenCanvas(true)));
    const linenMaterial = standard({ map: linen, bumpMap: linen, bumpScale: 0.009, roughness: 0.95, color: "#ffffff" });
    const coverEdgeMaterial = standard({ color: "#a89071", roughness: 0.92 });
    const coverFrontMaterial = standard({ map: titleLinen, bumpMap: linen, bumpScale: 0.009, roughness: 0.92 });
    const lowerCover = box(4.52, 5.96, 0.11, [coverEdgeMaterial, coverEdgeMaterial, coverEdgeMaterial, coverEdgeMaterial, linenMaterial, linenMaterial]);
    lowerCover.position.set(2.26, 0, -0.302); book.add(lowerCover);
    const coverHinge = new THREE.Group(); coverHinge.position.set(0, 0, -0.03); book.add(coverHinge);
    const hardCover = box(4.52, 5.96, 0.12, [coverEdgeMaterial, coverEdgeMaterial, coverEdgeMaterial, coverEdgeMaterial, coverFrontMaterial, linenMaterial]);
    hardCover.position.set(2.26, 0, 0.28); coverHinge.add(hardCover);
    const binding = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.085, 0.085, 5.96, 24)), standard({ color: "#927859", roughness: 0.9 }));
    binding.position.set(0, 0, -0.16); binding.castShadow = true; book.add(binding);
    const paperEdge = keep(pageTexture(edgeCanvas()));
    const edgeMaterial = standard({ map: paperEdge, roughness: 1 });
    const cream = standard({ color: "#eee6d5", roughness: 1 });
    const leftGroup = new THREE.Group(); leftGroup.name = "Left resting page and stack"; leftGroup.visible = false; book.add(leftGroup);
    const rightGroup = new THREE.Group(); book.add(rightGroup);
    for (const [group, direction] of [[leftGroup, -1], [rightGroup, 1]] as const) {
      const stack = box(4.38, 5.78, 0.23, [edgeMaterial, edgeMaterial, edgeMaterial, edgeMaterial, cream, cream]);
      stack.position.set(direction * 2.2, 0, -0.057); group.add(stack);
      // Separate fine cream layers at the outer margin make the stack dimensional.
      for (let i = 0; i < 5; i++) {
        const layer = box(4.4 + i * 0.008, 5.8 + i * 0.008, 0.008, cream);
        layer.position.set(direction * (2.2 + i * 0.004), -i * 0.003, -0.015 - i * 0.035); group.add(layer);
      }
    }
    const leftCanvas = createPageCanvas(); const rightCanvas = createPageCanvas();
    const leftTexture = keep(pageTexture(leftCanvas)); const rightTexture = keep(pageTexture(rightCanvas));
    const leftMaterial = standard({ map: leftTexture, roughness: 1, side: THREE.FrontSide });
    const rightMaterial = standard({ map: rightTexture, roughness: 1, side: THREE.FrontSide });
    // Translate positive-winding geometries rather than using a negative scale:
    // left u=0 is the OUTER left edge; photos and serif labels remain readable.
    const leftGeometry = keep(new THREE.PlaneGeometry(WIDTH, HEIGHT, 8, 8)); leftGeometry.translate(-WIDTH / 2, 0, 0);
    const rightGeometry = keep(new THREE.PlaneGeometry(WIDTH, HEIGHT, 8, 8)); rightGeometry.translate(WIDTH / 2, 0, 0);
    const leftPage = new THREE.Mesh(leftGeometry, leftMaterial); leftPage.position.z = PAGE_Z; leftPage.receiveShadow = true; leftGroup.add(leftPage);
    const rightPage = new THREE.Mesh(rightGeometry, rightMaterial); rightPage.position.z = PAGE_Z; rightPage.receiveShadow = true; rightGroup.add(rightPage);
    const leafFrontCanvas = createPageCanvas(); const leafBackCanvas = createPageCanvas();
    const leafFrontTexture = keep(pageTexture(leafFrontCanvas)); const leafBackTexture = keep(pageTexture(leafBackCanvas));
    leafBackTexture.wrapS = THREE.RepeatWrapping; leafBackTexture.repeat.x = -1; leafBackTexture.offset.x = 1;
    const leafGeometry = keep(createLeafGeometry(WIDTH, HEIGHT));
    const leafFrontMaterial = standard({ map: leafFrontTexture, side: THREE.FrontSide, roughness: 1 });
    const leafBackMaterial = standard({ map: leafBackTexture, side: THREE.BackSide, roughness: 1 });
    const leafFront = new THREE.Mesh(leafGeometry, leafFrontMaterial);
    const leafBack = new THREE.Mesh(leafGeometry, leafBackMaterial);
    for (const leaf of [leafFront, leafBack]) {
      leaf.position.z = LEAF_Z; leaf.visible = false; leaf.frustumCulled = false;
      leaf.castShadow = true; leaf.receiveShadow = true; book.add(leaf);
    }
    // A narrow, two-sided free-edge ribbon follows the curved geometry itself.
    const ribbonGeometry = keep(new THREE.BufferGeometry());
    const ribbonPositions = new Float32Array((25 * 2) * 3);
    ribbonGeometry.setAttribute("position", new THREE.BufferAttribute(ribbonPositions, 3).setUsage(THREE.DynamicDrawUsage));
    const ribbonIndices: number[] = [];
    for (let i = 0; i < 24; i++) { const a = i * 2; ribbonIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    ribbonGeometry.setIndex(ribbonIndices);
    const ribbon = new THREE.Mesh(ribbonGeometry, standard({ color: "#efe6d3", side: THREE.DoubleSide, roughness: 1 }));
    ribbon.position.z = LEAF_Z; ribbon.visible = false; ribbon.frustumCulled = false; book.add(ribbon);
    // Soft contact shadow under the lifted sheet complements actual shadow maps.
    const shadowCanvas = document.createElement("canvas"); shadowCanvas.width = 128; shadowCanvas.height = 128;
    const shadowContext = shadowCanvas.getContext("2d")!;
    const shadowGradient = shadowContext.createRadialGradient(64, 64, 0, 64, 64, 62);
    shadowGradient.addColorStop(0, "rgba(48,36,20,.45)"); shadowGradient.addColorStop(1, "rgba(48,36,20,0)");
    shadowContext.fillStyle = shadowGradient; shadowContext.fillRect(0, 0, 128, 128);
    const shadowMaterial = keep(new THREE.MeshBasicMaterial({ map: keep(pageTexture(shadowCanvas)), transparent: true, depthWrite: false, opacity: 0 }));
    const contact = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), shadowMaterial);
    contact.position.z = PAGE_Z + 0.004; contact.visible = false; book.add(contact);
    const sourceLeft = createPageCanvas(); const sourceRight = createPageCanvas();
    const targetLeft = createPageCanvas(); const targetRight = createPageCanvas();
    const masked = createPageCanvas();

    const paint = (canvas: HTMLCanvasElement, chapter: number, side: "left" | "right", beat: number, progress: number) => {
      paintPage(canvas, chapters[chapter], side, beat, progress, images);
    };
    const publish = (timestamp: number) => {
      const state: BookSceneState = { phase: timeline.phase, chapter: timeline.chapter, beat: timeline.beat,
        progress: timeline.progress, ready, ...(error ? { error } : {}) };
      const phaseKey = `${state.phase}/${state.chapter}/${state.beat}/${timeline.turns}`;
      if (phaseKey !== lastPhaseKey) {
        history.push({ phase: state.phase, chapter: state.chapter, beat: state.beat, turns: timeline.turns, at: timestamp });
        if (history.length > 160) history.shift();
        lastPhaseKey = phaseKey;
        console.info("[diary]", phaseKey, { left: leftPage.uuid, right: rightPage.uuid });
      }
      (window as DebugWindow).__diary = { ...state, playing: propsRef.current.playing, reducedMotion: timeline.reducedMotion,
        turns: timeline.turns, leafProgress: timeline.phase === "turning" ? smooth(timeline.progress) : 0,
        direction: timeline.turn?.direction || 0, queued: timeline.queued, elapsed: timeline.elapsed,
        meshIds: { left: leftPage.uuid, right: rightPage.uuid, leafFront: leafFront.uuid, leafBack: leafBack.uuid, cover: hardCover.uuid },
        camera: camera.position.toArray(), book: book.position.toArray(), coverRotation: coverHinge.rotation.y,
        leafVisible: leafFront.visible, decodedPhotos: images.size, frame, history: [...history] };
      propsRef.current.onState(state);
    };
    const syncAudio = () => {
      if (!audio) return;
      audio.setMuted(propsRef.current.muted);
      if (!propsRef.current.playing || !ready || timeline.phase === "closed" || timeline.phase === "ended") audio.pause();
      else void audio.play();
    };
    const resetAudio = () => {
      audio?.dispose(); audio = createDiaryAudio(); audio.setMuted(propsRef.current.muted);
      audio.fadeTo(0, 0); audio.fadeTo(0.28, 1500);
    };
    resetAudio();
    runtimeRef.current = {
      start() {
        if (!ready || disposed) return;
        timeline.start(); paintDirty = true; lastTimestamp = null;
        // This invocation is synchronous in the Start user action.
        if (timeline.phase !== "ended") { audio?.setMuted(propsRef.current.muted); void audio?.play(); }
      },
      replay() {
        if (!ready || disposed) return;
        timeline.replay(); frozenTurn = null; paintDirty = true; lastTimestamp = null;
        resetAudio(); void audio?.play();
      },
      next() { timeline.navigate(1); }, previous() { timeline.navigate(-1); }, syncAudio,
    };
    const resize = () => {
      if (disposed) return;
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, rect.width); const h = Math.max(1, rect.height);
      renderer.setSize(w, h, false); camera.aspect = w / h;
      // Two framings: held spreads stay large (base distance), while the
      // cover swing and page curl dolly out so the swinging free edge
      // (z up to ~4.0, projecting far below the flat page) never clips the
      // stage. A projected sweep of the leaf/cover geometry (true lookAt
      // pitch 0.12) gives worst-case NDCy ~0.82/0.87 at the dolly factor
      // below, versus ~1.19/1.27 at base distance. applyCamera() owns the
      // per-frame distance; resize() only recomputes the base distance.
      const verticalFov = THREE.MathUtils.degToRad(24);
      baseDistance = Math.max(7.2 / (2 * Math.tan(verticalFov / 2)), 9.55 / (2 * Math.tan(verticalFov / 2) * camera.aspect));
      // Inline the rest pose here: applyCamera is defined later in this
      // effect, and resize() runs immediately below, before that const.
      camera.aspect = w / h;
      camera.position.set(0, baseDistance * 0.12, baseDistance);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix(); paintDirty = true; renderDirty = true;
    };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    const preferenceChanged = () => {
      // Preserve normalized phase progress when duration changes. No new curl
      // is introduced when the user requests reduced motion mid-transition.
      const p = timeline.progress; timeline.reducedMotion = preference.matches;
      timeline.elapsed = p * timeline.duration; frozenTurn = null; paintDirty = true; lastTimestamp = null;
    };
    preference.addEventListener("change", preferenceChanged);
    const contextLost = (event: Event) => {
      event.preventDefault(); ready = false; audio?.pause();
      publishFailure("The 3D graphics context was interrupted. Reload the diary to restore the book.");
    };
    renderer.domElement.addEventListener("webglcontextlost", contextLost);

    // Decode ALL selected originals before making Start available. A loader
    // error is surfaced to the UI, never silently accepted as blank paper.
    const unique = [...new Set(getDiaryPhotos().map(photo => photo.src))];
    Promise.all(unique.map(src => new Promise<void>((resolve, reject) => {
      const image = new Image(); image.decoding = "async";
      image.onload = async () => {
        try {
          await image.decode();
          if (image.naturalWidth <= 0) throw new Error(src);
          if (!disposed) images.set(src, image);
          resolve();
        } catch { reject(new Error(src)); }
      };
      image.onerror = () => reject(new Error(src)); image.src = src;
    }))).then(() => {
      if (disposed) return;
      ready = true; paintDirty = true; syncAudio();
    }).catch((reason: Error) => {
      if (!disposed) publishFailure(`An original photograph could not be decoded: ${reason.message}. Reload after checking the photo asset.`);
    });

    const copy = (to: HTMLCanvasElement, from: HTMLCanvasElement) => {
      const ctx = to.getContext("2d")!; ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.drawImage(from, 0, 0);
    };
    const freezeTurn = () => {
      const turn = timeline.turn!;
      const heldProgress = timeline.reducedMotion ? 0.5 : painterProgress(turn.photoProgress);
      paint(sourceLeft, turn.from, "left", turn.beat, heldProgress);
      paint(sourceRight, turn.from, "right", turn.beat, heldProgress);
      const firstProgress = timeline.reducedMotion ? 0.5 : 0;
      paint(targetLeft, turn.to, "left", 0, firstProgress);
      paint(targetRight, turn.to, "right", 0, firstProgress);
      copy(leafFrontCanvas, turn.direction === 1 ? sourceRight : targetRight);
      copy(leafBackCanvas, turn.direction === 1 ? targetLeft : sourceLeft);
      leafFrontTexture.needsUpdate = true; leafBackTexture.needsUpdate = true;
      frozenTurn = turn;
    };
    const revealUnderPage = (to: HTMLCanvasElement, outgoing: HTMLCanvasElement, incoming: HTMLCanvasElement, progress: number, reverse: boolean) => {
      // Incoming sheet appears only after the first half. A narrow, soft seam
      // travels from the binding to the outer edge; no texture identity swap.
      const p = smooth((progress - 0.5) / 0.43);
      if (p <= 0) { copy(to, outgoing); return; }
      if (p >= 1) { copy(to, incoming); return; }
      const ctx = masked.getContext("2d")!; ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, masked.width, masked.height); ctx.drawImage(incoming, 0, 0);
      const edge = p * (masked.width + 80) - 40;
      const mask = ctx.createLinearGradient(reverse ? masked.width - edge - 40 : edge - 40, 0,
        reverse ? masked.width - edge + 40 : edge + 40, 0);
      mask.addColorStop(0, reverse ? "rgba(0,0,0,0)" : "rgba(0,0,0,1)");
      mask.addColorStop(1, reverse ? "rgba(0,0,0,1)" : "rgba(0,0,0,0)");
      ctx.globalCompositeOperation = "destination-in"; ctx.fillStyle = mask; ctx.fillRect(0, 0, masked.width, masked.height);
      ctx.globalCompositeOperation = "source-over";
      copy(to, outgoing); to.getContext("2d")!.drawImage(masked, 0, 0);
    };
    const repaint = () => {
      if (!ready) return;
      if (timeline.phase === "turning") {
        if (frozenTurn !== timeline.turn) freezeTurn();
        const p = timeline.progress;
        if (timeline.reducedMotion) {
          blendCanvas(leftCanvas, sourceLeft, targetLeft, smooth(p)); blendCanvas(rightCanvas, sourceRight, targetRight, smooth(p));
        } else if (timeline.turn!.direction === 1) {
          copy(leftCanvas, sourceLeft); revealUnderPage(rightCanvas, sourceRight, targetRight, p, false);
        } else {
          copy(rightCanvas, sourceRight); revealUnderPage(leftCanvas, sourceLeft, targetLeft, p, true);
        }
      } else {
        frozenTurn = null;
        const progress = timeline.phase === "holding" ? timeline.progress : timeline.phase === "ending" || timeline.phase === "ended" ? 1 : 0;
        for (const side of ["left", "right"] as const) {
          const canvas = side === "left" ? leftCanvas : rightCanvas;
          if (timeline.reducedMotion) {
            const a = side === "left" ? sourceLeft : sourceRight;
            const b = side === "left" ? targetLeft : targetRight;
            paint(b, timeline.chapter, side, timeline.beat, 0.5);
            if (timeline.beat > 0 && progress < BOOK_TIMING.dissolveFraction && timeline.phase === "holding") {
              paint(a, timeline.chapter, side, timeline.beat - 1, 0.5);
              blendCanvas(canvas, a, b, smooth(progress / BOOK_TIMING.dissolveFraction));
            } else copy(canvas, b);
          } else paint(canvas, timeline.chapter, side, timeline.beat, painterProgress(progress));
        }
      }
      leftTexture.needsUpdate = true; rightTexture.needsUpdate = true;
    };
    const updatePhysicalPose = () => {
      const p = smooth(timeline.progress);
      if (timeline.phase === "closed") {
        coverHinge.rotation.y = 0; hardCover.visible = true; leftGroup.visible = false;
      } else if (timeline.phase === "opening") {
        if (timeline.reducedMotion) {
          coverHinge.rotation.y = 0; hardCover.visible = timeline.progress < 0.5;
          leftGroup.visible = timeline.progress >= 0.5;
        } else {
          hardCover.visible = true; coverHinge.rotation.y = -Math.PI * p;
          leftGroup.visible = p >= 0.5;
        }
      } else {
        hardCover.visible = true; leftGroup.visible = true;
        coverHinge.rotation.y = -Math.PI + (!timeline.reducedMotion && (timeline.phase === "ending" || timeline.phase === "ended") ? 0.055 * p : 0);
      }
      const turning = timeline.phase === "turning" && !timeline.reducedMotion;
      leafFront.visible = turning; leafBack.visible = turning; ribbon.visible = turning; contact.visible = turning;
      if (turning) {
        updateLeafGeometry(leafGeometry, WIDTH, HEIGHT, p, timeline.turn!.direction);
        const position = leafGeometry.getAttribute("position");
        const normal = leafGeometry.getAttribute("normal");
        for (let row = 0; row < 25; row++) {
          const index = row * 65 + 64;
          for (let face = 0; face < 2; face++) {
            const offset = face === 0 ? 0.003 : -0.003;
            const target = (row * 2 + face) * 3;
            ribbonPositions[target] = position.getX(index) + normal.getX(index) * offset;
            ribbonPositions[target + 1] = position.getY(index) + normal.getY(index) * offset;
            ribbonPositions[target + 2] = position.getZ(index) + normal.getZ(index) * offset;
          }
        }
        ribbonGeometry.getAttribute("position").needsUpdate = true; ribbonGeometry.computeVertexNormals();
        const forwardP = timeline.turn!.direction === 1 ? p : 1 - p;
        const lift = Math.sin(Math.PI * forwardP);
        contact.position.x = Math.cos(Math.PI * forwardP) * 1.1;
        contact.scale.set(0.45 + lift * 1.7, HEIGHT * 1.1, 1);
        shadowMaterial.opacity = 0.48 * lift;
      }
    };
    // Dolly envelope: 1 at rest/held poses, DOLLY during opening/turning.
    // smooth() (smoothstep) keeps the camera move continuous with the page.
    const applyCamera = () => {
      const active = !timeline.reducedMotion &&
        (timeline.phase === "opening" || timeline.phase === "turning");
      const p = smooth(timeline.progress);
      const envelope = active ? Math.sin(Math.PI * p) : 0;
      const distance = baseDistance * (1 + (DOLLY_FACTOR - 1) * envelope);
      camera.position.set(0, distance * 0.12, distance);
      camera.lookAt(0, 0, 0);
    };
    const animate = (timestamp: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(animate); frame++;
      const delta = lastTimestamp === null ? 0 : Math.min(0.25, Math.max(0, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;
      if (ready && propsRef.current.playing && !document.hidden) {
        const oldPhase = timeline.phase;
        timeline.tick(delta);
        if (timeline.phase !== oldPhase) {
          paintDirty = true;
          if (timeline.phase === "ending") audio?.fadeTo(0.1, timeline.reducedMotion ? 700 : 2500);
          if (timeline.phase === "ended") audio?.pause();
        }
      }
      const visualKey = `${timeline.phase}/${timeline.chapter}/${timeline.beat}/${timeline.turns}/${timeline.reducedMotion}`;
      const boundary = visualKey !== lastVisualKey;
      if (boundary) { paintDirty = true; renderDirty = true; lastVisualKey = visualKey; }
      updatePhysicalPose();
      applyCamera();
      // First frame of a turn must have frozen photo maps BEFORE the renderer
      // displays a leaf. Thereafter dynamic canvas uploads are capped at 20fps.
      let painted = false;
      if (ready && (paintDirty || timestamp - lastPaint >= 50) &&
          (paintDirty || (propsRef.current.playing && (timeline.phase === "holding" || timeline.phase === "turning")))) {
        repaint(); paintDirty = false; lastPaint = timestamp; painted = true;
      }
      const physicalMotion = ready && propsRef.current.playing &&
        (timeline.phase === "opening" || timeline.phase === "turning" || timeline.phase === "ending");
      if (boundary || physicalMotion) renderer.shadowMap.needsUpdate = true;
      // Held photographs render at texture cadence; static paused/closed poses
      // need no repeated shadow or fragment passes. RAF still owns the clock.
      if (painted || physicalMotion || renderDirty) { renderer.render(scene, camera); renderDirty = false; }
      if (timestamp - lastState >= 100) { publish(timestamp); lastState = timestamp; }
    };
    const visibility = () => {
      lastTimestamp = null;
      if (document.hidden) audio?.pause(); else syncAudio();
    };
    document.addEventListener("visibilitychange", visibility);
    raf = requestAnimationFrame(animate);
    return () => {
      disposed = true; cancelAnimationFrame(raf); observer.disconnect();
      preference.removeEventListener("change", preferenceChanged);
      document.removeEventListener("visibilitychange", visibility);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      runtimeRef.current = null; audio?.dispose();
      for (const resource of resources) resource.dispose();
      key.shadow.map?.dispose(); renderer.dispose(); renderer.forceContextLoss();
      renderer.domElement.remove(); images.clear();
      delete (window as DebugWindow).__diary;
    };
  }, []);

  return <div ref={hostRef} className="diary-book-scene" data-book-scene="true"
    style={{ width: "100%", height: "100%", minHeight: 1, overflow: "hidden", background: "#e7dfd2" }} />;
});

export default BookScene;
