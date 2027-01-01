import { OkLab, Srgb } from '@palette-atlas/color';
import type { Strip } from '@palette-atlas/strip';
import { ArrowSteps } from '../arrow-steps.ts';
import { paintImage } from '../image-adapters.ts';

// A small speaking vocabulary. Compare the marker to these swatches in the
// same perceptual space the Studio already uses to choose its highlight.
const SWATCHES = ([
  ['black', 0, 0, 0], ['dark gray', 67, 67, 67], ['gray', 128, 128, 128],
  ['light gray', 195, 195, 195], ['white', 255, 255, 255],
  ['dark red', 131, 20, 30], ['red', 234, 37, 33], ['pink', 251, 152, 178],
  ['brown', 127, 74, 37], ['tan', 203, 164, 121], ['orange', 250, 143, 28],
  ['yellow', 250, 226, 44], ['cream', 252, 239, 189], ['olive', 129, 131, 35],
  ['dark green', 18, 80, 43], ['green', 28, 160, 65], ['light green', 150, 236, 126],
  ['teal', 12, 132, 133], ['turquoise', 54, 209, 189], ['cyan', 0, 245, 255],
  ['dark blue', 20, 41, 115], ['blue', 31, 84, 240], ['light blue', 135, 201, 246],
  ['purple', 130, 55, 162], ['lavender', 193, 158, 240], ['magenta', 234, 32, 206],
] as const).map(([name, r, g, b]) => ({ name, color: OkLab.fromSrgb(Srgb.fromBytes(r, g, b)) }));

function colorName(marker: Srgb | undefined): string {
  if (!marker) return 'transparent';
  const { l, a, b } = OkLab.fromSrgb(marker);
  let nearest = '';
  let best = Infinity;
  for (const { name, color } of SWATCHES) {
    const distance = (color.l - l) ** 2 + (color.a - a) ** 2 + (color.b - b) ** 2;
    if (distance < best) {
      nearest = name;
      best = distance;
    }
  }
  return nearest;
}

/**
 * The strip, drawn big, with a marker that pins one segment and shows its color in a bubble.
 * Observer: pointing at the strip reports the segment under the pointer, and leaving it reports
 * undefined; so do its arrow keys (see ArrowSteps), stripe by stripe.
 */
export class StripView {
  readonly element = document.createElement('div');
  readonly #canvas = document.createElement('canvas');
  readonly #marker = document.createElement('div');
  readonly #steps: ArrowSteps;
  #segments = 0;
  #color: Srgb | undefined;

  constructor(onPoint: (segment: number | undefined) => void) {
    this.element.className = 'strip-stack';
    this.#canvas.className = 'studio-strip';
    this.#steps = new ArrowSteps(this.#canvas, {
      name: 'Strip',
      onStep: onPoint,
      describe: (segment) =>
        segment === undefined ? `${this.#segments} stripes` : `Stripe ${segment + 1} of ${this.#segments}, ${colorName(this.#color)}`,
    });
    this.#marker.className = 'segment-marker';
    this.#marker.setAttribute('aria-hidden', 'true');
    this.#marker.hidden = true;
    this.element.append(this.#canvas, this.#marker);

    // offsetX is measured inside the canvas's border, across its clientWidth.
    const report = (event: PointerEvent): void => {
      const position = Math.floor((event.offsetX / this.#canvas.clientWidth) * this.#segments);
      onPoint(Math.min(Math.max(position, 0), this.#segments - 1));
    };
    this.#canvas.addEventListener('pointermove', report);
    this.#canvas.addEventListener('pointerdown', report);
    this.#canvas.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') onPoint(undefined);
    });
  }

  show(strip: Strip): void {
    this.#segments = strip.segmentCount;
    paintImage(this.#canvas, strip.toImage());
    this.#steps.setCount(this.#segments);
    this.unmark();
  }

  /** Pins a segment, showing its color, or none for a segment without visible pixels. */
  mark(segment: number, color: Srgb | undefined): void {
    this.#marker.style.setProperty('--at', String(segment / this.#segments));
    this.#marker.style.setProperty('--span', String(1 / this.#segments));
    this.#marker.style.setProperty('--color', color?.toHex() ?? 'transparent');
    this.#marker.hidden = false;
    this.#color = color;
    this.#steps.show(segment);
  }

  unmark(): void {
    this.#marker.hidden = true;
    this.#color = undefined;
    this.#steps.show(undefined);
  }
}
