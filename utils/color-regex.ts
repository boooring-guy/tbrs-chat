/**
 * Returns the hex color if a valid hex code, otherwise returns default gray.
 * Accepts hex codes in the form: #abc, #abcd, #aabbcc, #aabbccdd (case insensitive).
 */
export function getValidHexColor(
  color: string,
  defaultHex = "#808080"
): string {
  const hexRegex = /^#([A-Fa-f0-9]{3,4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/
  if (typeof color === "string" && hexRegex.test(color)) {
    return color
  }
  return defaultHex
}
