import { Srgb } from '@palette-atlas/color';
import { describe, expect, it } from 'vitest';
import { colorName } from './color-name.ts';

describe('the name of a stripe', () => {
  it('keeps every neutral gray on the black-to-white scale', () => {
    const neutrals = ['black', 'dark gray', 'gray', 'light gray', 'white'];
    for (let value = 0; value <= 255; value++) {
      const sample = Srgb.fromBytes(value, value, value);
      expect(neutrals, sample.toHex()).toContain(colorName(sample));
    }
  });

  it('recognizes the dark end of that scale even with a small cast', () => {
    expect(colorName(Srgb.fromBytes(0x13, 0x13, 0x13))).toBe('black');
    expect(colorName(Srgb.fromBytes(0x1a, 0x1a, 0x1a))).toBe('dark gray');
    expect(colorName(Srgb.fromBytes(0x30, 0x30, 0x30))).toBe('dark gray');
    expect(colorName(Srgb.fromBytes(0x30, 0x2f, 0x30))).toBe('dark gray');
  });

  it('keeps dark brown out of cool shadows', () => {
    expect(colorName(Srgb.fromBytes(0x12, 0x30, 0x1c))).toBe('dark green');
    for (const shade of [Srgb.fromBytes(0x12, 0x0c, 0x24), Srgb.fromBytes(0x0c, 0x1a, 0x10)]) {
      expect(['black', 'dark gray']).toContain(colorName(shade));
    }
  });

  it('keeps the hue in dark brown and dark blue', () => {
    expect(colorName(Srgb.fromBytes(0x4a, 0x34, 0x22))).toBe('dark brown');
    expect(colorName(Srgb.fromBytes(0x3a, 0x2a, 0x1a))).toBe('dark brown');
    expect(colorName(Srgb.fromBytes(0, 0, 128))).toBe('dark blue');
  });
});
