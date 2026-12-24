export interface RgbColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

export interface HslColor {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface OklchColor {
  l: number; // 0-1
  c: number; // ~0-0.4
  h: number; // 0-360
}

export type CssUnit = "px" | "rem" | "em" | "pt" | "vw" | "vh" | "percent";

export interface UnitConversionContext {
  rootFontSize: number;
  viewportWidth: number;
  viewportHeight: number;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function parseHexColor(raw: string): RgbColor | null {
  const cleaned = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = Number.parseInt(cleaned[0] + cleaned[0], 16);
    const g = Number.parseInt(cleaned[1] + cleaned[1], 16);
    const b = Number.parseInt(cleaned[2] + cleaned[2], 16);
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = Number.parseInt(cleaned.slice(0, 2), 16);
    const g = Number.parseInt(cleaned.slice(2, 4), 16);
    const b = Number.parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = ((gn - bn) / delta) % 6;
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const hueSector = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hueSector % 2) - 1));
  const m = ln - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hueSector < 1) {
    [r1, g1, b1] = [c, x, 0];
  } else if (hueSector < 2) {
    [r1, g1, b1] = [x, c, 0];
  } else if (hueSector < 3) {
    [r1, g1, b1] = [0, c, x];
  } else if (hueSector < 4) {
    [r1, g1, b1] = [0, x, c];
  } else if (hueSector < 5) {
    [r1, g1, b1] = [x, 0, c];
  } else {
    [r1, g1, b1] = [c, 0, x];
  }

  return {
    r: clampByte((r1 + m) * 255),
    g: clampByte((g1 + m) * 255),
    b: clampByte((b1 + m) * 255),
  };
}

function srgbChannelToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function linearChannelToSrgb(v: number): number {
  const clamped = Math.max(0, Math.min(1, v));
  const srgb =
    clamped <= 0.0031308
      ? clamped * 12.92
      : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return clampByte(srgb * 255);
}

export function rgbToOklch({ r, g, b }: RgbColor): OklchColor {
  const lr = srgbChannelToLinear(r);
  const lg = srgbChannelToLinear(g);
  const lb = srgbChannelToLinear(b);

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const okL = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const okA = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const okB = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const chroma = Math.hypot(okA, okB);
  let hue = (Math.atan2(okB, okA) * 180) / Math.PI;
  if (hue < 0) hue += 360;

  return {
    l: Number(okL.toFixed(3)),
    c: Number(chroma.toFixed(3)),
    h: chroma < 0.0005 ? 0 : Math.round(hue),
  };
}

export function oklchToRgb({ l, c, h }: OklchColor): RgbColor {
  const rad = (h * Math.PI) / 180;
  const okA = c * Math.cos(rad);
  const okB = c * Math.sin(rad);

  const l_ = (l + 0.3963377774 * okA + 0.2158037573 * okB) ** 3;
  const m_ = (l - 0.1055613458 * okA - 0.0638541728 * okB) ** 3;
  const s_ = (l - 0.0894841775 * okA - 1.291485548 * okB) ** 3;

  const lr = +4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const lg = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const lb = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;

  return {
    r: linearChannelToSrgb(lr),
    g: linearChannelToSrgb(lg),
    b: linearChannelToSrgb(lb),
  };
}

export function getRelativeLuminance({ r, g, b }: RgbColor): number {
  const lr = srgbChannelToLinear(r);
  const lg = srgbChannelToLinear(g);
  const lb = srgbChannelToLinear(b);
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function getContrastRatio(fg: RgbColor, bg: RgbColor): number {
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function getWcagCompliance(ratio: number) {
  return {
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
  };
}

export function toPxFromUnit(
  value: number,
  unit: CssUnit,
  ctx: UnitConversionContext
): number {
  if (!Number.isFinite(value)) return 0;
  const root = ctx.rootFontSize > 0 ? ctx.rootFontSize : 16;
  const vw = ctx.viewportWidth > 0 ? ctx.viewportWidth : 1440;
  const vh = ctx.viewportHeight > 0 ? ctx.viewportHeight : 900;

  switch (unit) {
    case "px":
      return value;
    case "rem":
    case "em":
      return value * root;
    case "pt":
      return (value * 96) / 72;
    case "vw":
      return (value / 100) * vw;
    case "vh":
      return (value / 100) * vh;
    case "percent":
      return (value / 100) * root;
  }
}

export function convertFromPx(
  px: number,
  ctx: UnitConversionContext
): Record<CssUnit, number> {
  const root = ctx.rootFontSize > 0 ? ctx.rootFontSize : 16;
  const vw = ctx.viewportWidth > 0 ? ctx.viewportWidth : 1440;
  const vh = ctx.viewportHeight > 0 ? ctx.viewportHeight : 900;
  const round = (n: number) => Number(n.toFixed(4));

  return {
    px: round(px),
    rem: round(px / root),
    em: round(px / root),
    pt: round((px * 72) / 96),
    vw: round((px / vw) * 100),
    vh: round((px / vh) * 100),
    percent: round((px / root) * 100),
  };
}
