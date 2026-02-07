import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function common() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        'error-field': {
          // base styles
          /*tw*/ '@apply mt-4 ml-6 text-red-800 font-semibold text-xs': {},
        },
      }),
    )
  })
}
