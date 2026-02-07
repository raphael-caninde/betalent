import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function label() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        label: {
          // base styles
          /*tw*/ '@apply text-black-base text-base font-semibold leading-4': {},
        },
      }),
    )
  })
}
