import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function topBar() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        'top-bar': {
          // base styles
          /*tw*/ '@apply h-2 w-full bg-primary-800 transition-all duration-500': {},

          '&-alert': {
            /*tw*/ '@apply font-manrope text-black-base flex w-full justify-between text-sm font-semibold fixed top-0 rounded-b-2xl border border-t-0 px-6 py-4':
              {},
          },

          '&-alert-yellow': {
            /*tw*/ '@apply bg-yellow-100': {},
          },

          '&-alert-red': {
            /*tw*/ '@apply bg-red-100': {},
          },
        },
      }),
    )
  })
}
