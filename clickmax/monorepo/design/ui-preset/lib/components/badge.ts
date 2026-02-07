import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function badge() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        badge: {
          // base styles
          /*tw*/ '@apply font-manrope flex w-full max-w-max items-center justify-center gap-1 rounded-[32px] px-2 py-1 text-[9px] font-semibold uppercase leading-4':
            {},

          '&-green': {
            // TODO: get color from theme
            /*tw*/ '@apply text-primary-500 bg-[#B3FF53]': {},
          },

          '&-red': {
            // TODO: get color from theme and fix red pallete
            /*tw*/ '@apply bg-[#FAE8E3] text-red-800': {},
          },

          '&-gray': {
            /*tw*/ '@apply bg-gray-200 text-gray-700': {},
          },

          '&-blue': {
            /*tw*/ '@apply bg-primary-100 text-primary-800': {},
          },

          '&-yellow': {
            /*tw*/ '@apply bg-[#FFFBDC] text-[#BE8B06]': {},
          },
        },
      }),
    )
  })
}
