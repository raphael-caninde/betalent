import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function box() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        box: {
          // base styles
          /*tw*/ '@apply p-6 rounded-lg bg-white w-full h-full': {},

          '&-title': {
            /*tw*/ '@apply font-manrope text-slate-12 text-xl font-semibold': {},
          },

          '&-body-text': {
            /*tw*/ '@apply font-manrope text-sm font-semibold text-slate-12': {},
          },

          '&-item-title': {
            /*tw*/ '@apply font-manrope text-slate-12 text-sm font-medium': {},
          },

          '&-item-subtitle': {
            /*tw*/ '@apply font-manrope text-sm font-medium text-gray-500': {},
          },
        },
        'list-box': {
          // base styles
          /*tw*/ '@apply p-6 px-4 rounded-lg bg-white w-full h-full': {},
        },
      }),
    )
  })
}
