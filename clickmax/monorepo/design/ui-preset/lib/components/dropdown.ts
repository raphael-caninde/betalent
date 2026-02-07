import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function dropdown() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        dropdown: {
          '&-content': {
            /*tw*/ '@apply font-manrope flex min-w-[336px] flex-col gap-y-6 border border-gray-200 bg-white px-8 py-6':
              {},
          },
          '&-trigger': {
            /*tw*/ '@apply focus-visible:outline-none': {},
          },
          '&-item': {
            /*tw*/ '@apply data-[highlighted=""]:focus-visible:outline-none': {},
          },
          '&-separator': {
            /*tw*/ '@apply h-px bg-gray-300': {},
          },
        },
      }),
    )
  })
}
