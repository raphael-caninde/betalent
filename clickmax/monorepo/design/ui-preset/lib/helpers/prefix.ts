import type { CSSRuleObject } from 'tailwindcss/types/config'

const themePrefix = 'cm-'

export function addPrefixIntoComponent(object: Record<string, unknown>) {
  const objectEntries = Object.entries(object).map(([key, value]) => {
    let newKey = key

    if (!key.includes(themePrefix)) {
      const [oldKey] = key.split('.')

      newKey = `.${themePrefix}${oldKey}`
    }

    return { [newKey]: value }
  })

  return objectEntries.reduce((acc, value) => {
    Object.assign(acc, value)
    return acc
  }, {}) as CSSRuleObject
}
