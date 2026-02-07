export function getPlatformName(checkoutUrl: string) {
  const patterns = {
    Ticto: /(ticto\.app)/i,
    Hotmart: /hotmart\.com/i,
    Clickmax: /clickmax\.io/i,
    Eduzz: /eduzz\.com/i,
  }
  for (const [platform, pattern] of Object.entries(patterns)) {
    if (pattern.test(checkoutUrl)) {
      return platform
    }
  }
  return 'unknown'
}
