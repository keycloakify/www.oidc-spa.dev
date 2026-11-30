import { cn } from "#lib/utils";
import { useEffect, useRef } from "react";

/**
 * Drifting clouds rendered with an ordered (Bayer) dither, in the style of
 * dither-kit (https://tripwire.sh/dither-kit): a low-resolution canvas scaled
 * up with crisp pixels. The color comes from the element's CSS `color`, so it
 * follows the theme.
 *
 * The loop paints only while the field is on screen; browsers already pause
 * requestAnimationFrame in hidden tabs. Under reduced motion it paints a
 * single still frame.
 */
export function DitherField(props: {
  /** CSS px per dither cell. Bigger is chunkier. */
  cell?: number;
  /** Overall opacity multiplier. */
  opacity?: number;
  className?: string;
}) {
  const { cell = 3, opacity = 1, className } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas === null || !ctx) {
      return;
    }

    const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rgb = readColor(canvas);
    let image: ImageData | undefined;
    let frameId = 0;
    // Assume on screen until the observer says otherwise, so the first frames
    // never wait on it.
    let isVisible = true;
    let lastPaint = 0;
    const startedAt = performance.now();

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      // Every cell is computed each frame: on wide screens, grow the cells
      // rather than the count, to keep a frame around 10ms.
      const effectiveCell = Math.max(cell, Math.sqrt((width * height) / MAX_CELLS));
      const cols = Math.max(4, Math.round(width / effectiveCell));
      const rows = Math.max(4, Math.round(height / effectiveCell));
      if (canvas.width !== cols || canvas.height !== rows) {
        canvas.width = cols;
        canvas.height = rows;
      }
      // Also when the canvas kept its size from a previous mount (Strict Mode,
      // hot reload): without a buffer nothing would ever be painted.
      if (image?.width !== cols || image.height !== rows) {
        image = ctx.createImageData(cols, rows);
      }
    };

    const paint = (seconds: number) => {
      if (image === undefined) {
        return;
      }
      paintField(image, rgb, opacity, seconds);
      ctx.putImageData(image, 0, 0);
    };

    // The loop always runs and skips frames rather than being started and
    // stopped: a missed start event can't leave the field frozen.
    const loop = (now: number) => {
      frameId = requestAnimationFrame(loop);
      // 24 fps is plenty for a slow drift.
      if (!isVisible || now - lastPaint < 41) {
        return;
      }
      lastPaint = now;
      paint((now - startedAt) / 1000);
    };

    resize();
    paint(0);
    if (!isReducedMotion) {
      frameId = requestAnimationFrame(loop);
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      paint((performance.now() - startedAt) / 1000);
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting ?? true;
    });
    intersectionObserver.observe(canvas);

    // The theme toggles a class on <html>: pick up the new color.
    const themeObserver = new MutationObserver(() => {
      rgb = readColor(canvas);
      paint((performance.now() - startedAt) / 1000);
    });
    themeObserver.observe(document.documentElement, { attributeFilter: ["class"] });

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [cell, opacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none [image-rendering:pixelated]", className)}
    />
  );
}

/** Upper bound on cells painted per frame. */
const MAX_CELLS = 60_000;

/** Opacity of lit cells, from a cloud's thin edge to its dense core. */
const TONES = [0.22, 0.38, 0.56, 0.78, 1];

/** 4×4 Bayer matrix as 0–1 thresholds. */
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((value) => (value + 0.5) / 16));

function paintField(
  image: ImageData,
  [r, g, b]: [number, number, number],
  opacity: number,
  seconds: number,
) {
  const { width: cols, height: rows, data } = image;
  // Noise is sampled in a space where the short side spans about 3 units,
  // so the clouds keep their size whatever the aspect ratio.
  const scale = 3 / Math.min(cols, rows);
  const t = seconds * 0.06;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const u = x * scale;
      const v = y * scale;
      // Domain warp: a slow noise bends the coordinates of the main one,
      // which gives the clouds their soft, folding outlines.
      const warp = noise(u * 0.7 + t, v * 0.7 - t * 0.6);
      const n =
        noise(u + warp * 1.4 - t * 0.8, v + warp * 1.1 + t * 0.5) * 0.7 +
        noise(u * 2.1 + t * 1.3, v * 2.1 - warp) * 0.3;
      const density = smoothstep(0.52, 0.9, n);

      const lit = density > BAYER4[y & 3]![x & 3]!;
      // One color, lighter nuances by opacity: the dense core is solid, the
      // body steps down through a few flat tints (quantized so they read as
      // printed tones, not a blur), and a slow second noise lightens patches
      // inside each cloud. Off cells keep a faint wash so edges stay soft.
      const tone = TONES[Math.min(TONES.length - 1, Math.floor(density * TONES.length))]!;
      const shade = 0.65 + 0.35 * noise(u * 1.6 - t * 0.4, v * 1.6 + t * 0.7);
      const alpha = (lit ? tone * shade : 0.1 * density) * opacity;

      const index = (y * cols + x) * 4;
      data[index] = r;
      data[index + 1] = g;
      data[index + 2] = b;
      data[index + 3] = alpha * 255;
    }
  }
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Smooth 2D value noise in 0–1. */
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function hash(x: number, y: number) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** The element's CSS color as rgb, whatever notation the theme uses (oklch…). */
function readColor(element: HTMLElement): [number, number, number] {
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) {
    return [0, 0, 0];
  }
  probe.fillStyle = getComputedStyle(element).color;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}
