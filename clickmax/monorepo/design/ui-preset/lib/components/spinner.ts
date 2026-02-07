import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function spinner() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        spinner: {
          // base styles
          /*tw*/ '@apply h-4 w-4 animate-spin fill-gray-500 stroke-none text-gray-200 m-auto': {},
        },
      }),
    )
  })
}
