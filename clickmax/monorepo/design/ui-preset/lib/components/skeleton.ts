import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function skeleton() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        skeleton: {
          // base styles
          /*tw*/ '@apply flex h-full w-full animate-pulse bg-gray-200': {},
        },
      }),
    )
  })
}
