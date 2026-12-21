/**
 * Turns one custom colour into the accent tokens the site already uses.
 *
 * The site has a light paper theme and a dark ink theme, and small accent text
 * must stay readable on both. So the chosen colour is adjusted per theme: the
 * light theme gets a darker stop, the dark theme a brighter one. Gradient
 * stops keep the same hue with small shifts, so a green accent never shows an
 * amber gradient.
 */

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR.test(value);
}

type Rgb = [number, number, number];

const LIGHT_BG = "#faf7f2";
const DARK_BG = "#0a0c11";

function toRgb(color: string): Rgb {
  const clean = color.replace("#", "");
  return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
}

function toHex([r, g, b]: Rgb): string {
  const channel = (value: number) =>
    Math.round(Math.max(0, Math.min(255, value)))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

function mix(from: Rgb, to: Rgb, amount: number): Rgb {
  return [from[0] + (to[0] - from[0]) * amount, from[1] + (to[1] - from[1]) * amount, from[2] + (to[2] - from[2]) * amount];
}

function channelLuminance(value: number): number {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance([r, g, b]: Rgb): number {
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

function contrast(a: Rgb, b: Rgb): number {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Nudges a colour toward black or white until it reads on the given background. */
function readable(color: Rgb, background: Rgb, ratio: number): Rgb {
  const target: Rgb = luminance(background) > 0.35 ? [0, 0, 0] : [255, 255, 255];
  let current = color;
  for (let step = 0; step < 24 && contrast(current, background) < ratio; step += 1) {
    current = mix(current, target, 0.09);
  }
  return current;
}

function shiftHue([r, g, b]: Rgb, degrees: number): Rgb {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const delta = max - min;
  let hue = 0;
  let saturation = 0;

  if (delta !== 0) {
    saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
  }

  hue = (hue + degrees + 360) % 360;
  const c = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - c / 2;
  let next: Rgb = [0, 0, 0];
  if (hue < 60) next = [c, x, 0];
  else if (hue < 120) next = [x, c, 0];
  else if (hue < 180) next = [0, c, x];
  else if (hue < 240) next = [0, x, c];
  else if (hue < 300) next = [x, 0, c];
  else next = [c, 0, x];
  return [(next[0] + m) * 255, (next[1] + m) * 255, (next[2] + m) * 255];
}

function tokens(color: string, mode: "light" | "dark"): Record<string, string> {
  const background = toRgb(mode === "light" ? LIGHT_BG : DARK_BG);
  const accent = readable(toRgb(color), background, 4.5);
  const hover = mix(accent, mode === "light" ? [0, 0, 0] : [255, 255, 255], 0.2);
  const ramp = [-34, -12, 14, 38].map((degrees) => toHex(readable(shiftHue(accent, degrees), background, 3)));

  return {
    "--c-accent": toHex(accent),
    "--c-accent-soft": `rgba(${accent.map((value) => Math.round(value)).join(", ")}, ${mode === "light" ? 0.12 : 0.16})`,
    "--c-accent-ink": luminance(accent) > 0.42 ? "#0a0a0b" : "#ffffff",
    "--c-btn-hover": toHex(hover),
    "--rgb-t1": ramp[0],
    "--rgb-t2": ramp[1],
    "--rgb-t3": ramp[2],
    "--rgb-t4": ramp[3],
  };
}

/** CSS for the two themes; the layout injects it only when a custom colour is set. */
export function accentCss(color: string): string {
  const body = (values: Record<string, string>) =>
    Object.entries(values)
      .map(([name, value]) => `${name}:${value}`)
      .join(";");
  return `html[data-accent="custom"]{${body(tokens(color, "dark"))}}html[data-theme="light"][data-accent="custom"]{${body(tokens(color, "light"))}}`;
}
