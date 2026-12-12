import { useEffect, useRef } from "react";
import { clampTransform, drawPoster, POSTER_H, POSTER_W, type PhotoTransform } from "@/lib/poster";

type Props = {
  template: HTMLImageElement;
  photo: ImageBitmap | HTMLImageElement | null;
  transform: PhotoTransform;
  onTransform?: (t: PhotoTransform) => void;
  name: string;
  village: string;
  showGuide?: boolean;
  label: string;
};

export function PosterCanvas({ template, photo, transform, onTransform, name, village, showGuide, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const tRef = useRef(transform);
  tRef.current = transform;
  const interactive = Boolean(photo && onTransform);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!ctx) return;
    drawPoster(ctx, template, { photo, transform, name, village, showGuide: Boolean(showGuide && photo) });
  }, [template, photo, transform, name, village, showGuide]);

  // Wheel zoom (non-passive so the page does not scroll while zooming the photo).
  useEffect(() => {
    const c = ref.current;
    if (!c || !interactive || !photo || !onTransform) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const t = tRef.current;
      onTransform(clampTransform(photo.width, photo.height, { ...t, zoom: t.zoom * Math.exp(-e.deltaY * 0.0015) }));
    };
    c.addEventListener("wheel", onWheel, { passive: false });
    return () => c.removeEventListener("wheel", onWheel);
  }, [interactive, photo, onTransform]);

  const scale = () => {
    const r = ref.current?.getBoundingClientRect();
    return r && r.width > 0 ? POSTER_W / r.width : 1;
  };

  return (
    <canvas
      ref={ref}
      width={POSTER_W}
      height={POSTER_H}
      role="img"
      aria-label={label}
      className={`block h-auto w-full select-none ${interactive ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
      onPointerDown={(e) => {
        if (!interactive) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.current.size === 2) {
          const [a, b] = [...pointers.current.values()];
          if (a && b) pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: tRef.current.zoom };
        }
      }}
      onPointerMove={(e) => {
        const prev = pointers.current.get(e.pointerId);
        if (!prev || !photo || !onTransform) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const t = tRef.current;
        if (pointers.current.size >= 2 && pinch.current) {
          const [a, b] = [...pointers.current.values()];
          if (!a || !b) return;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          onTransform(clampTransform(photo.width, photo.height, { ...t, zoom: pinch.current.zoom * (d / pinch.current.dist) }));
          return;
        }
        const k = scale();
        onTransform(clampTransform(photo.width, photo.height, { ...t, x: t.x + (e.clientX - prev.x) * k, y: t.y + (e.clientY - prev.y) * k }));
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size < 2) pinch.current = null;
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        pinch.current = null;
      }}
    />
  );
}

/** Renders the final poster at the master's original pixel size and returns a JPG blob. */
export function exportPosterJpeg(
  template: HTMLImageElement,
  input: { photo: ImageBitmap | HTMLImageElement | null; transform: PhotoTransform; name: string; village: string },
): Promise<Blob> {
  const c = document.createElement("canvas");
  c.width = POSTER_W;
  c.height = POSTER_H;
  const ctx = c.getContext("2d");
  if (!ctx) return Promise.reject(new Error("Canvas unavailable"));
  drawPoster(ctx, template, { ...input, showGuide: false });
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), "image/jpeg", 0.95),
  );
}
