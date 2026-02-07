import * as components from './components'
import * as theme from './theme'

const { colors, ..._baseTheme } = theme

const _plugins = {
  ...components,
}

type Plugin = keyof typeof _plugins

export const plugins = {
  select: (...pluginsToSetup: Plugin[]) => {
    const pluginsSet = new Set<Plugin>(pluginsToSetup)

    return Array.from(pluginsSet).map((plugin) => _plugins[plugin]())
  },
  all: () => Object.values(_plugins).map((plugin) => plugin()),
}

/**
 * Theme tokens that don't change from app to app
 *
 * `colors` are not included, you must to import and select the color swatch apart
 */
const baseTheme = _baseTheme

export { colors, baseTheme }
