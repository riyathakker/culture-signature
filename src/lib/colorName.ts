/** Everyday name for a picked colour, such as "Red" or "Gold". */
export function hexToColorName(hex: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return "";
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  const light = max - chroma / 2;

  if (light < 0.1) return "Black";
  if (light > 0.96) return "White";
  if (chroma < 0.08) {
    if (light < 0.18) return "Black";
    if (light > 0.88) return "White";
    return light > 0.7 ? "Silver" : "Grey";
  }

  const sector = max === r ? (g - b) / chroma : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  const hue = (sector * 60 + 360) % 360;

  if (hue < 15 || hue >= 345) return light < 0.3 ? "Maroon" : light > 0.7 ? "Pink" : "Red";
  if (hue < 68 && light > 0.65 && chroma < 0.4) return "Beige";
  if (hue < 40) return light < 0.4 || chroma < 0.5 ? "Brown" : "Orange";
  if (hue < 52) return light < 0.3 ? "Brown" : light < 0.6 ? "Gold" : "Yellow";
  if (hue < 68) return light < 0.35 ? "Green" : "Yellow";
  if (hue < 165) return "Green";
  if (hue < 195) return "Turquoise";
  if (hue < 255) return light < 0.27 ? "Navy" : "Blue";
  if (hue < 290) return "Purple";
  return hue >= 320 || light >= 0.5 ? "Pink" : "Purple";
}
