export function removeWhitespaces (string) {
  if (string) {
    return string.trim().replace(/\s+/g, ' ')
  }
}
