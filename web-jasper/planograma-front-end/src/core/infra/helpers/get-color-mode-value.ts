import { getTheme } from './get-theme'

export function getColorModeValue(dark: string, light: string) {
  const styles = getComputedStyle(document.documentElement)
  const currentTheme = getTheme()

  if (currentTheme === 'dark') {
    return styles.getPropertyValue(dark).trim()
  }

  return styles.getPropertyValue(light).trim()
}
