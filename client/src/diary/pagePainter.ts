import {
  chapters,
  DIARY_BEAT_SECONDS,
  DIARY_PHOTO_DISSOLVE_SECONDS,
  type DiaryChapter,
  type DiaryPhoto,
} from "./chapters";

/** Original photographs are the only image content. This painter has no clock,
 * animation loop, network access, random refresh, or page-turn responsibility. */
const PAGE_WIDTH = 1024;
const PAGE_HEIGHT = 1365;
const DISSOLVE_FRACTION = DIARY_PHOTO_DISSOLVE_SECONDS / DIARY_BEAT_SECONDS;
const PAPER = "#f5eedf";
const MOUNT = "#fffbf2";
const INK = "#514b40";
const MUTED_INK = "#8b8170";
const PHOTO_AREA: Rect = { x: 48, y: 112, w: 928, h: 1184 };

type Side = "left" | "right";
type Rect = { x: number; y: number; w: number; h: number };
type PageCache = {
  key: string;
  base: HTMLCanvasElement;
  dissolve: HTMLCanvasElement;
  slots: Rect[];
};
const pageCache = new WeakMap<HTMLCanvasElement, PageCache>();
const paperCache = new Map<string, HTMLCanvasElement>();

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

function smooth(value: number): number {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function hash(text: string): number {
  let value = 2166136261;
  for (let i = 0; i < text.length; i++) {
    value = Math.imul(value ^ text.charCodeAt(i), 16777619);
  }
  return value >>> 0;
}

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Must be called in the browser (like the scene that owns the texture). */
export function createPageCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  return canvas;
}

function paperFor(side: Side): HTMLCanvasElement {
  const existing = paperCache.get(side);
  if (existing) return existing;
  const canvas = createPageCanvas();
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Fixed microscopic colour variation, not an animated film-grain overlay.
  const random = seeded(0x1a11b00c + (side === "left" ? 1 : 2));
  const grain = ctx.getImageData(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  for (let pixel = 0; pixel < grain.data.length; pixel += 4) {
    const variation = (random() - 0.5) * 3;
    grain.data[pixel] += variation;
    grain.data[pixel + 1] += variation;
    grain.data[pixel + 2] += variation;
  }
  ctx.putImageData(grain, 0, 0);
  const light = ctx.createLinearGradient(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  light.addColorStop(0, "rgba(255,255,248,0.18)");
  light.addColorStop(0.6, "rgba(255,255,248,0)");
  light.addColorStop(1, "rgba(155,131,91,0.025)");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Short fibres are generated once and stay attached to the physical sheet.
  ctx.lineCap = "round";
  for (let i = 0; i < 2300; i++) {
    const x = random() * PAGE_WIDTH;
    const y = random() * PAGE_HEIGHT;
    const length = 0.7 + random() * 5.5;
    const angle = random() * Math.PI;
    ctx.strokeStyle = `rgba(123,105,76,${0.015 + random() * 0.04})`;
    ctx.lineWidth = 0.3 + random() * 0.45;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    ctx.stroke();
  }

  const spine = side === "left" ? PAGE_WIDTH : 0;
  const inward = side === "left" ? PAGE_WIDTH - 74 : 74;
  const gutter = ctx.createLinearGradient(spine, 0, inward, 0);
  gutter.addColorStop(0, "rgba(73,52,31,0.13)");
  gutter.addColorStop(0.18, "rgba(88,65,36,0.065)");
  gutter.addColorStop(0.55, "rgba(104,84,54,0.02)");
  gutter.addColorStop(1, "rgba(104,84,54,0)");
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  // Only a fine edge line; curled-leaf lighting belongs to the Three.js scene.
  ctx.strokeStyle = "rgba(129,109,78,0.14)";
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, PAGE_WIDTH - 1, PAGE_HEIGHT - 1);
  paperCache.set(side, canvas);
  return canvas;
}

function photoRatio(photo: DiaryPhoto | undefined): number {
  if (!photo || !Number.isFinite(photo.w) || !Number.isFinite(photo.h) || photo.w <= 0 || photo.h <= 0) {
    return 0.75;
  }
  return photo.w / photo.h;
}

/** Choose one template for the WHOLE chapter, not a new layout on each beat.
 * One picture uses the entire hero field. Two mostly-portrait pictures sit
 * side by side; landscape or mixed pairs stack. Future larger arrays use a
 * regular grid, without silently discarding photographs. */
function slotsFor(chapter: DiaryChapter, side: Side): Rect[] {
  const beats = Array.isArray(chapter.beats) ? chapter.beats : [];
  const count = Math.max(1, ...beats.map((beat) => beat[side]?.length ?? 0));
  if (count === 1) return [{ ...PHOTO_AREA }];
  const gap = 24;
  if (count === 2) {
    const all = beats.flatMap((beat) => beat[side] ?? []);
    const portrait = all.length > 0 && all.filter((photo) => photoRatio(photo) < 0.9).length / all.length >= 0.75;
    if (portrait) {
      const width = (PHOTO_AREA.w - gap) / 2;
      return [
        { ...PHOTO_AREA, w: width },
        { x: PHOTO_AREA.x + width + gap, y: PHOTO_AREA.y, w: width, h: PHOTO_AREA.h },
      ];
    }
    const height = (PHOTO_AREA.h - gap) / 2;
    return [
      { ...PHOTO_AREA, h: height },
      { x: PHOTO_AREA.x, y: PHOTO_AREA.y + height + gap, w: PHOTO_AREA.w, h: height },
    ];
  }
  const columns = 2;
  const rows = Math.ceil(count / columns);
  const width = (PHOTO_AREA.w - gap) / columns;
  const height = (PHOTO_AREA.h - gap * (rows - 1)) / rows;
  return Array.from({ length: count }, (_, index) => ({
    x: PHOTO_AREA.x + (index % columns) * (width + gap),
    y: PHOTO_AREA.y + Math.floor(index / columns) * (height + gap),
    w: width,
    h: height,
  }));
}

function makePageCache(chapter: DiaryChapter, side: Side): PageCache {
  const base = createPageCanvas();
  const ctx = base.getContext("2d");
  if (ctx) {
    ctx.drawImage(paperFor(side), 0, 0);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    let titleSize = 29;
    ctx.font = `${titleSize}px Georgia, 'Times New Roman', serif`;
    while (ctx.measureText(chapter.title || "").width > PHOTO_AREA.w && titleSize > 18) {
      ctx.font = `${--titleSize}px Georgia, 'Times New Roman', serif`;
    }
    ctx.fillText(chapter.title || "", PHOTO_AREA.x + 4, 55, PHOTO_AREA.w);
    ctx.fillStyle = MUTED_INK;
    ctx.font = "17px Georgia, 'Times New Roman', serif";
    ctx.fillText(chapter.date || "", PHOTO_AREA.x + 5, 83, PHOTO_AREA.w);
    const chapterIndex = Math.max(0, chapters.findIndex((item) => item.id === chapter.id));
    const folio = chapterIndex * 2 + (side === "left" ? 1 : 2);
    ctx.font = "17px Georgia, 'Times New Roman', serif";
    ctx.textAlign = side === "left" ? "left" : "right";
    ctx.fillText(String(folio).padStart(2, "0"), side === "left" ? 54 : PAGE_WIDTH - 54, PAGE_HEIGHT - 29);
  }
  return {
    key: `${chapter.id}\u0000${chapter.title}\u0000${chapter.date}\u0000${side}`,
    base,
    dissolve: createPageCanvas(),
    slots: slotsFor(chapter, side),
  };
}

function isReady(image: HTMLImageElement | undefined): image is HTMLImageElement {
  return !!image && image.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
}

function paintPhoto(
  ctx: CanvasRenderingContext2D,
  slot: Rect,
  photo: DiaryPhoto,
  image: HTMLImageElement,
  progress: number,
): void {
  // Trust decoded original aspect ratio over malformed/obsolete metadata.
  const ratio = image.naturalWidth / image.naturalHeight;
  const border = 12;
  const innerW = Math.max(1, slot.w - border * 2);
  const innerH = Math.max(1, slot.h - border * 2);
  const width = Math.min(innerW, innerH * ratio);
  const height = width / ratio;
  const x = slot.x + (slot.w - width) / 2;
  const y = slot.y + (slot.h - height) / 2;

  ctx.save();
  ctx.shadowColor = "rgba(58,43,25,0.18)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 7;
  ctx.fillStyle = MOUNT;
  ctx.fillRect(x - border, y - border, width + border * 2, height + border * 2);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "rgba(141,124,94,0.12)";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(x - border + 0.5, y - border + 0.5, width + border * 2 - 1, height + border * 2 - 1);

  // A genuine 1.02 relative-scale move, entirely INSIDE the contain fit. The
  // largest frame is still 100% visible; there is no source crop and no clip.
  const eased = smooth(progress);
  const identity = hash(photo.src);
  const zoomIn = (identity & 1) === 0;
  const travel = zoomIn ? eased : 1 - eased;
  const scale = 1 / 1.02 + (1 - 1 / 1.02) * travel;
  const drawW = width * scale;
  const drawH = height * scale;
  const directionX = (identity & 2) === 0 ? 1 : -1;
  const directionY = (identity & 4) === 0 ? 1 : -1;
  const offsetX = (width - drawW) * 0.2 * directionX * (eased * 2 - 1);
  const offsetY = (height - drawH) * 0.2 * directionY * (eased * 2 - 1);
  try {
    // The five-argument form draws the ENTIRE decoded photo, including edges.
    ctx.drawImage(image, x + (width - drawW) / 2 + offsetX, y + (height - drawH) / 2 + offsetY, drawW, drawH);
  } catch {
    // An image can become unavailable between preload and paint. Keep its
    // quiet cream mount, never a stock replacement or an invented caption.
  }
  ctx.restore();
}

function paintPhotos(
  ctx: CanvasRenderingContext2D,
  cache: PageCache,
  photos: readonly DiaryPhoto[],
  progress: number,
  images: Map<string, HTMLImageElement>,
  fallback: readonly DiaryPhoto[] = [],
): void {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  cache.slots.forEach((slot, index) => {
    let photo = photos[index];
    let image = photo ? images.get(photo.src) : undefined;
    let heldProgress = progress;
    // While a new asset loads, retain the previous ORIGINAL in the same slot.
    if (!isReady(image)) {
      photo = fallback[index];
      image = photo ? images.get(photo.src) : undefined;
      heldProgress = 1;
    }
    if (photo && isReady(image)) paintPhoto(ctx, slot, photo, image, heldProgress);
  });
}

/** Paints a fixed physical page. beatProgress is normalized HOLD progress, not
 * seconds or curl progress. Shared story timing sets the dissolve fraction
 * (currently 15%); the remaining hold uses a subtle safe-scale move. A paused caller can
 * repaint the same inputs forever and receive exactly the same pixels. */
export function paintPage(
  canvas: HTMLCanvasElement,
  chapter: DiaryChapter,
  side: "left" | "right",
  beatIndex: number,
  beatProgress: number,
  images: Map<string, HTMLImageElement>,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const key = `${chapter.id}\u0000${chapter.title}\u0000${chapter.date}\u0000${side}`;
  let cache = pageCache.get(canvas);
  if (!cache || cache.key !== key) {
    cache = makePageCache(chapter, side);
    pageCache.set(canvas, cache);
  }
  const beats = Array.isArray(chapter.beats) ? chapter.beats : [];
  const index = Math.floor(clamp(beatIndex, 0, Math.max(0, beats.length - 1)));
  const progress = clamp(beatProgress);
  const current = beats[index]?.[side] ?? [];
  const previous = index > 0 ? beats[index - 1]?.[side] ?? [] : [];
  const transition = index > 0 ? smooth(progress / DISSOLVE_FRACTION) : 1;

  ctx.save();
  ctx.setTransform(canvas.width / PAGE_WIDTH, 0, 0, canvas.height / PAGE_HEIGHT, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(cache.base, 0, 0);
  if (transition < 1 && previous.length) {
    // Previous and current layers are opaque, identical-paper pages. Overlaying
    // current at t is a true linear dissolve, not two translucent images that
    // dim to paper at the midpoint. Labels and fibres never move or flicker.
    paintPhotos(ctx, cache, previous, 1, images, current);
    const layer = cache.dissolve.getContext("2d");
    if (layer) {
      layer.clearRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
      layer.drawImage(cache.base, 0, 0);
      paintPhotos(layer, cache, current, progress, images, previous);
      ctx.globalAlpha = transition;
      ctx.drawImage(cache.dissolve, 0, 0);
    }
  } else {
    paintPhotos(ctx, cache, current, progress, images, previous);
  }
  ctx.restore();
}
