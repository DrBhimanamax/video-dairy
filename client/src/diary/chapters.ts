/** Original family-photo data only. Timestamps are source EXIF wall-clock times;
 * no timezone is inferred. Dimensions describe the preserved local derivatives.
 */
export interface DiaryPhoto {
  src: string;
  w: number;
  h: number;
  stamp: string;
}

export interface DiaryBeat {
  left: DiaryPhoto[];
  right: DiaryPhoto[];
}

export interface DiaryChapter {
  id: string;
  title: string;
  date: string;
  beats: DiaryBeat[];
}

/** One beat occupies eight seconds, including its gentle photo dissolve.
 * The scene owns playback; photo data must never start a physical page turn.
 */
export const DIARY_BEAT_SECONDS = 8;
export const DIARY_PHOTO_DISSOLVE_SECONDS = 1.2;

const photo = (
  filename: string,
  w: number,
  h: number,
  stamp: string,
): DiaryPhoto => ({ src: `/photos/${filename}`, w, h, stamp });

/** Each spread stays physically open for all its beats. Both pages always
 * carry an original photograph, and left-to-right reading follows source time.
 * Add future chapters here without changing the renderer's chapter logic.
 */
export const chapters: DiaryChapter[] = [
  {
    id: "niagara-on-the-lake",
    title: "Niagara-on-the-Lake",
    date: "11 Oct 2026",
    beats: [
      {
        left: [photo("20261011_152037.jpg", 1600, 900, "2026-10-11T15:20:37")],
        right: [photo("20261011_152425.jpg", 746, 1600, "2026-10-11T15:24:26")],
      },
      {
        left: [photo("20261011_154932.jpg", 746, 1600, "2026-10-11T15:49:33")],
        right: [photo("20261011_160540.jpg", 746, 1600, "2026-10-11T16:05:40")],
      },
      {
        left: [photo("20261011_171703.jpg", 1600, 695, "2026-10-11T17:17:11")],
        right: [photo("20261011_171915.jpg", 686, 1600, "2026-10-11T17:19:15")],
      },
    ],
  },
  {
    id: "niagara-falls",
    title: "Niagara Falls",
    date: "12 Oct 2026",
    beats: [
      {
        left: [photo("20261012_085550.jpg", 1600, 746, "2026-10-12T08:55:51")],
        right: [photo("IMG_20261012_090214.jpg", 720, 1600, "2026-10-12T09:02:10")],
      },
      {
        left: [photo("IMG_20261012_090842.jpg", 1600, 900, "2026-10-12T09:08:42")],
        right: [photo("20261012_092927.jpg", 746, 1600, "2026-10-12T09:29:28")],
      },
      {
        left: [photo("20261012_094055.jpg", 1600, 746, "2026-10-12T09:40:55")],
        right: [photo("20261012_114611.jpg", 746, 1600, "2026-10-12T11:46:12")],
      },
    ],
  },
  {
    id: "bala-muskoka",
    title: "Bala · Muskoka",
    date: "16 Oct 2026",
    beats: [
      {
        left: [photo("20261016_134443.jpg", 1600, 747, "2026-10-16T13:44:43")],
        right: [photo("20261016_135330.jpg", 747, 1600, "2026-10-16T13:53:31")],
      },
      {
        left: [photo("20261016_135454.jpg", 747, 1600, "2026-10-16T13:54:54")],
        right: [photo("20261016_145601.jpg", 747, 1600, "2026-10-16T14:56:01")],
      },
      {
        left: [photo("20261016_152303.jpg", 1200, 1600, "2026-10-16T15:23:03")],
        right: [photo("20261016_153217.jpg", 1600, 685, "2026-10-16T15:32:17")],
      },
    ],
  },
  {
    id: "toronto-waterfront",
    title: "Toronto Waterfront",
    date: "18 Oct 2026",
    beats: [
      {
        left: [photo("20261018_183325.jpg", 747, 1600, "2026-10-18T18:33:25")],
        right: [photo("20261018_184539.jpg", 1600, 746, "2026-10-18T18:45:40")],
      },
      {
        left: [photo("20261018_190034.jpg", 685, 1600, "2026-10-18T19:00:35")],
        right: [photo("20261018_190055.jpg", 1600, 685, "2026-10-18T19:00:55")],
      },
      {
        left: [photo("20261018_190757.jpg", 1600, 746, "2026-10-18T19:07:58")],
        right: [photo("20261018_191242.jpg", 1600, 746, "2026-10-18T19:12:46")],
      },
    ],
  },
];

/** Flat playback/preload order. There is no assumption of four chapters. */
export function getDiaryPhotos(
  candidate: readonly DiaryChapter[] = chapters,
): DiaryPhoto[] {
  return candidate.flatMap((chapter) =>
    chapter.beats.flatMap((beat) => [...beat.left, ...beat.right]),
  );
}

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function chapterDay(date: string): string | undefined {
  const match = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/.exec(date);
  if (!match) return undefined;
  const month = months.indexOf(match[2]);
  if (month < 0) return undefined;
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
}

function validStamp(stamp: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(stamp)) return false;
  // UTC is used only to validate calendar fields, never to label source time.
  const parsed = new Date(`${stamp}Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 19) === stamp;
}

/** Pure data checks for tests/integration. Returns actionable issues; does not
 * fetch assets or claim that the animated film has passed visual QA.
 */
export function validateChapters(
  candidate: readonly DiaryChapter[] = chapters,
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const sources = new Set<string>();
  let previousStamp = "";

  if (!candidate.length) issues.push("The diary needs at least one chapter.");

  candidate.forEach((chapter, chapterIndex) => {
    const label = `Chapter ${chapterIndex + 1} (${chapter.id})`;
    if (!chapter.id.trim() || ids.has(chapter.id)) {
      issues.push(`${label}: chapter id must be nonempty and unique.`);
    }
    ids.add(chapter.id);
    if (!chapter.title.trim()) issues.push(`${label}: destination title is missing.`);
    const day = chapterDay(chapter.date);
    if (!day) issues.push(`${label}: date must use D Mon YYYY, e.g. 11 Oct 2026.`);
    if (chapter.beats.length < 2) issues.push(`${label}: needs at least two photo beats.`);

    const slots = chapter.beats[0];
    chapter.beats.forEach((beat, beatIndex) => {
      const beatLabel = `${label}, beat ${beatIndex + 1}`;
      const photos = [...beat.left, ...beat.right];
      if (!beat.left.length || !beat.right.length) {
        issues.push(`${beatLabel}: original photos are required on both pages.`);
      }
      if (photos.length < 2 || photos.length > 3) {
        issues.push(`${beatLabel}: use two or three photos across the spread.`);
      }
      if (slots && (beat.left.length !== slots.left.length || beat.right.length !== slots.right.length)) {
        issues.push(`${beatLabel}: keep the same page slot counts throughout the chapter.`);
      }
      photos.forEach((image) => {
        if (!/^\/photos\/[^/]+\.(?:jpe?g|png|webp)$/i.test(image.src)) {
          issues.push(`${beatLabel}: source must be a local original-photo derivative: ${image.src}.`);
        }
        if (sources.has(image.src)) issues.push(`${beatLabel}: repeated photo ${image.src}.`);
        sources.add(image.src);
        if (![image.w, image.h].every((value) => Number.isSafeInteger(value) && value > 0)) {
          issues.push(`${beatLabel}: invalid preserved dimensions for ${image.src}.`);
        }
        if (!validStamp(image.stamp)) {
          issues.push(`${beatLabel}: missing or invalid source timestamp for ${image.src}.`);
        } else {
          if (day && image.stamp.slice(0, 10) !== day) {
            issues.push(`${beatLabel}: ${image.src} was not captured on the chapter date.`);
          }
          if (previousStamp && image.stamp < previousStamp) {
            issues.push(`${beatLabel}: ${image.src} breaks source timestamp order.`);
          }
          previousStamp = image.stamp;
        }
      });
    });
  });
  return issues;
}

/** Opt-in assertion for build/tests; importing photo data has no side effects. */
export function assertValidChapters(
  candidate: readonly DiaryChapter[] = chapters,
): void {
  const issues = validateChapters(candidate);
  if (issues.length) throw new Error(`Invalid diary chapters:\n${issues.join("\n")}`);
}
