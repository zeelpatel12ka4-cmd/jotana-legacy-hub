import opening from "@/assets/portrait-opening.json";

// Geometry measured from the approved JPEG master (1755 x 1920 px).
// Every value is in master-poster pixels; the canvas always renders at this size.
export const POSTER_W = 1755;
export const POSTER_H = 1920;

// Inner portrait opening of the gold oval frame (inside the rim, never over it).
// The bottom of the opening disappears behind the nameplate ribbon at PHOTO_MAX_Y.
export const PHOTO = { cx: 339, cy: 470.5, rx: 279, ry: 290.5 } as const;
export const PHOTO_MAX_Y = 761;

// Text-safe areas inside the existing nameplate and village pill (no fills are drawn).
export type TextArea = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  centerY: number;
  maxSize: number;
  singleLineMinSize: number;
  twoLineMaxSize: number;
  minSize: number;
};
export const NAME_AREA: TextArea = {
  left: 190,
  right: 540,
  top: 776,
  bottom: 849,
  centerY: 813,
  maxSize: 61,
  singleLineMinSize: 35,
  twoLineMaxSize: 35,
  minSize: 26,
};
export const VILLAGE_AREA: TextArea = {
  left: 310,
  right: 530,
  top: 860,
  bottom: 929,
  centerY: 897,
  maxSize: 41,
  singleLineMinSize: 26,
  twoLineMaxSize: 26,
  minSize: 20,
};

export const POSTER_FONT = "'Noto Sans Gujarati', 'Noto Sans', sans-serif";
const NAME_COLOR = "#4f1005";
const VILLAGE_COLOR = "#ffffff";

export type PhotoTransform = { zoom: number; x: number; y: number };

/** Scale that makes the photo exactly cover the portrait opening at zoom 1. */
export function coverScale(imgW: number, imgH: number): number {
  return Math.max((PHOTO.rx * 2) / imgW, (PHOTO.ry * 2) / imgH);
}

/** Keep the photo covering the whole opening: no empty gaps at any edge. */
export function clampTransform(imgW: number, imgH: number, t: PhotoTransform): PhotoTransform {
  const zoom = Math.min(4, Math.max(1, t.zoom));
  const s = coverScale(imgW, imgH) * zoom;
  const maxX = Math.max(0, (imgW * s) / 2 - PHOTO.rx);
  const maxY = Math.max(0, (imgH * s) / 2 - PHOTO.ry);
  return { zoom, x: Math.min(maxX, Math.max(-maxX, t.x)), y: Math.min(maxY, Math.max(-maxY, t.y)) };
}

export type TextMeasurement = { width: number; ascent: number; descent: number };
export type TextLayout = {
  size: number;
  letterSpacing: number;
  lineHeight: number;
  lines: Array<{ text: string; width: number; ascent: number; descent: number }>;
  scaleX: number;
};
type MeasureLine = (text: string, size: number, letterSpacing: number) => TextMeasurement;

const MIN_READABLE_SCALE = 0.88;
const LONG_TEXT_TRACKING_EM = -0.015;

function graphemes(text: string): string[] {
  if (typeof Intl.Segmenter === "function") {
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
      (part) => part.segment,
    );
  }
  return Array.from(text);
}

function makeLayout(
  lines: TextLayout["lines"],
  size: number,
  letterSpacing: number,
  maxWidth: number,
): TextLayout {
  const scaleX = Math.min(1, ...lines.map((line) => maxWidth / Math.max(1, line.width)));
  return {
    size,
    letterSpacing,
    lineHeight: lines.length === 2 ? size * 1.1 : 0,
    lines,
    scaleX,
  };
}

function fitsArea(layout: TextLayout, area: TextArea): boolean {
  const first = layout.lines[0];
  const last = layout.lines.at(-1);
  if (!first || !last) return false;
  const inkHeight = first.ascent + layout.lineHeight + last.descent;
  return layout.scaleX >= MIN_READABLE_SCALE && inkHeight <= area.bottom - area.top + 0.5;
}

function bestSplit(
  text: string,
  size: number,
  letterSpacing: number,
  maxWidth: number,
  measure: MeasureLine,
  wordBoundariesOnly: boolean,
): TextLayout | null {
  const parts = graphemes(text);
  let best: { layout: TextLayout; score: number } | null = null;
  for (let i = 1; i < parts.length; i++) {
    if (wordBoundariesOnly && !/\s/.test(parts[i - 1] ?? "") && !/\s/.test(parts[i] ?? ""))
      continue;
    const left = parts.slice(0, i).join("").trim();
    const right = parts.slice(i).join("").trim();
    if (!left || !right) continue;
    const a = measure(left, size, letterSpacing);
    const b = measure(right, size, letterSpacing);
    const layout = makeLayout(
      [
        { text: left, ...a },
        { text: right, ...b },
      ],
      size,
      letterSpacing,
      maxWidth,
    );
    const score = Math.max(a.width, b.width) * 4 + Math.abs(a.width - b.width);
    if (!best || score < best.score) best = { layout, score };
  }
  return best?.layout ?? null;
}

/** Keeps short text large; longer text wraps into two balanced, readable lines. */
export function layoutFittedText(text: string, area: TextArea, measure: MeasureLine): TextLayout {
  const maxWidth = area.right - area.left;
  for (let size = area.maxSize; size >= area.singleLineMinSize; size--) {
    const untracked = measure(text, size, 0);
    const letterSpacing = untracked.width > maxWidth ? size * LONG_TEXT_TRACKING_EM : 0;
    const measured = letterSpacing === 0 ? untracked : measure(text, size, letterSpacing);
    const layout = makeLayout([{ text, ...measured }], size, letterSpacing, maxWidth);
    if (fitsArea(layout, area)) return layout;
  }

  // Prefer natural word breaks. Only unbroken strings fall back to grapheme breaks.
  for (const wordBoundariesOnly of [true, false]) {
    for (let size = area.twoLineMaxSize; size >= area.minSize; size--) {
      const layout = bestSplit(
        text,
        size,
        size * LONG_TEXT_TRACKING_EM,
        maxWidth,
        measure,
        wordBoundariesOnly,
      );
      if (layout && fitsArea(layout, area)) return layout;
    }
  }

  // Extreme schema-length input still stays inside the plate rather than clipping.
  return (
    bestSplit(text, area.minSize, area.minSize * LONG_TEXT_TRACKING_EM, maxWidth, measure, false) ??
    makeLayout([{ text, ...measure(text, area.minSize, 0) }], area.minSize, 0, maxWidth)
  );
}

type Src = CanvasImageSource & { width: number; height: number };

// The opening is not a mathematical ellipse: its widest row is near y=490,
// and the ribbon occludes its bottom. Trace the actual inner frame instead.
function portraitOpening(): Path2D {
  const path = new Path2D();
  opening.rows.forEach((row, i) => {
    const x = row[0];
    if (x === undefined) return;
    if (i === 0) path.moveTo(x, opening.top);
    else path.lineTo(x, opening.top + i + (i === opening.rows.length - 1 ? 1 : 0));
  });
  for (let i = opening.rows.length - 1; i >= 0; i--) {
    const x = opening.rows[i]?.[1];
    if (x !== undefined) path.lineTo(x, opening.top + i + (i === opening.rows.length - 1 ? 1 : 0));
  }
  path.closePath();
  return path;
}

// Two reusable 2× surfaces use ~103 MiB of RGBA backing storage, versus
// ~411 MiB at 4×. Keep only the current template's frame and one work surface.
const RENDER_SCALE = 2;
let cachedFrame: { template: Src; frame: HTMLCanvasElement; opening: Path2D } | null = null;
let composition: HTMLCanvasElement | null = null;

function renderCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = POSTER_W * RENDER_SCALE;
  canvas.height = POSTER_H * RENDER_SCALE;
  return canvas;
}

function portraitFrame(template: Src) {
  if (cachedFrame?.template === template) return cachedFrame;
  // Release the previous large backing store before replacing the template.
  if (cachedFrame) cachedFrame.frame.width = cachedFrame.frame.height = 0;
  const frame = renderCanvas();
  const ctx = frame.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const hole = portraitOpening();
  ctx.scale(RENDER_SCALE, RENDER_SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(template, 0, 0, POSTER_W, POSTER_H);
  ctx.globalCompositeOperation = "destination-out";
  ctx.fill(hole);
  const result = { template, frame, opening: hole };
  cachedFrame = result;
  return result;
}

export type PosterInput = {
  photo: Src | null;
  transform: PhotoTransform;
  name: string;
  village: string;
  showGuide?: boolean;
};

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  area: TextArea,
  weight: number,
  color: string,
) {
  const trackingContext = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  const supportsTracking = "letterSpacing" in ctx;
  const measure: MeasureLine = (value, size, letterSpacing) => {
    ctx.font = `${weight} ${size}px ${POSTER_FONT}`;
    if (supportsTracking) trackingContext.letterSpacing = `${letterSpacing}px`;
    const m = ctx.measureText(value);
    return {
      width: m.width,
      ascent: m.actualBoundingBoxAscent,
      descent: m.actualBoundingBoxDescent,
    };
  };

  const layout = layoutFittedText(text, area, measure);
  const first = layout.lines[0];
  const last = layout.lines.at(-1);
  if (!first || !last) return;
  // Optical centering uses the actual first-line ascent and last-line descent,
  // including Gujarati matras, rather than a font's oversized line box.
  const firstBaseline = area.centerY - (layout.lineHeight + last.descent - first.ascent) / 2;
  const cx = (area.left + area.right) / 2;
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `${weight} ${layout.size}px ${POSTER_FONT}`;
  if (supportsTracking) trackingContext.letterSpacing = `${layout.letterSpacing}px`;
  layout.lines.forEach((line, index) => {
    ctx.save();
    ctx.translate(cx, firstBaseline + index * layout.lineHeight);
    ctx.scale(layout.scaleX, 1);
    ctx.fillText(line.text, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

export function drawPoster(output: CanvasRenderingContext2D, template: Src, input: PosterInput) {
  const { frame } = portraitFrame(template);
  composition ??= renderCanvas();
  const ctx = composition.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.save();
  ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, POSTER_W, POSTER_H);
  ctx.drawImage(frame, 0, 0, POSTER_W, POSTER_H);

  const { photo } = input;
  if (photo) {
    const t = clampTransform(photo.width, photo.height, input.transform);
    const s = coverScale(photo.width, photo.height) * t.zoom;
    const w = photo.width * s;
    const h = photo.height * s;
    ctx.save();
    // The foreground supplies the single anti-aliased inner edge. Drawing the
    // photo beneath it avoids double-clipping or blending with the old portrait.
    ctx.beginPath();
    ctx.rect(PHOTO.cx - PHOTO.rx, PHOTO.cy - PHOTO.ry, PHOTO.rx * 2, PHOTO.ry * 2);
    ctx.clip();
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo, PHOTO.cx - w / 2 + t.x, PHOTO.cy - h / 2 + t.y, w, h);
    ctx.restore();
  }
  // Restore only the original foreground, never the sample portrait.
  ctx.drawImage(frame, 0, 0, POSTER_W, POSTER_H);

  const name = input.name.trim();
  const village = input.village.trim();
  if (name) drawFittedText(ctx, name, NAME_AREA, 800, NAME_COLOR);
  if (village) drawFittedText(ctx, village, VILLAGE_AREA, 600, VILLAGE_COLOR);
  ctx.restore();

  // Preview and JPG both call this function: one identical, high-quality
  // downsample after the mask, photo, foreground and text are composed.
  output.save();
  output.setTransform(1, 0, 0, 1, 0, 0);
  output.clearRect(0, 0, POSTER_W, POSTER_H);
  output.imageSmoothingEnabled = true;
  output.imageSmoothingQuality = "high";
  output.drawImage(composition, 0, 0, POSTER_W, POSTER_H);
  output.restore();
}
