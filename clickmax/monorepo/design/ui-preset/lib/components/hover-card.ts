import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function hoverCard() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        'hover-card': {
          '&-content': {
            /*tw*/ '@apply shadow-box-shadow bg-white rounded-lg p-4': {},
          },
          '&-trigger': {
            /*tw*/ '@apply focus-visible:outline-none': {},
          },
        },
      }),
    )
  })
}
