import { OkLab, Srgb } from '@palette-atlas/color';

// A small speaking vocabulary. Compare the marker to these swatches in the
// same perceptual space the Studio already uses to choose its highlight.
const SWATCHES = ([
  ['black', 0, 0, 0], ['dark gray', 67, 67, 67], ['gray', 128, 128, 128],
  ['light gray', 195, 195, 195], ['white', 255, 255, 255],
  ['dark red', 131, 20, 30], ['red', 234, 37, 33], ['pink', 251, 152, 178],
  ['dark brown', 66, 47, 30], ['brown', 127, 74, 37], ['tan', 203, 164, 121], ['orange', 250, 143, 28],
  ['yellow', 250, 226, 44], ['cream', 252, 239, 189], ['olive', 129, 131, 35],
  ['dark green', 18, 80, 43], ['green', 28, 160, 65], ['light green', 150, 236, 126],
  ['teal', 12, 132, 133], ['turquoise', 54, 209, 189], ['cyan', 0, 245, 255],
  ['dark blue', 20, 41, 115], ['blue', 31, 84, 240], ['light blue', 135, 201, 246],
  ['purple', 130, 55, 162], ['lavender', 193, 158, 240], ['magenta', 234, 32, 206],
] as const).map(([name, r, g, b]) => ({
  name,
  color: OkLab.fromSrgb(Srgb.fromBytes(r, g, b)),
  neutral: r === g && g === b,
}));

// In the shadows a blue or brown sample can be closer than either neighboring
// gray. For near-neutral colors, use only the lightness scale.
const GRAYS = SWATCHES.filter((swatch) => swatch.neutral);
const NEUTRAL_CHROMA = 0.02;

/** An approximate spoken name for the color under the Studio marker. */
export function colorName(marker: Srgb | undefined): string {
  if (!marker) return 'transparent';
  const { l, a, b } = OkLab.fromSrgb(marker);
  const choices = Math.hypot(a, b) < NEUTRAL_CHROMA ? GRAYS : SWATCHES;
  let nearest = '';
  let best = Infinity;
  for (const { name, color } of choices) {
    const distance = (color.l - l) ** 2 + (color.a - a) ** 2 + (color.b - b) ** 2;
    if (distance < best) {
      nearest = name;
      best = distance;
    }
  }
  return nearest;
}
