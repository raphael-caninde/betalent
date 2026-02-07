import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function textArea() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        'text-area': {
          // base styles
          /*tw*/ '@apply flex w-full items-center rounded-[14px] hover:cm-input-hover bg-slate-1 focus-within:cm-input-focus':
            {},

          // size variations
          '&-small': {
            /*tw*/ '@apply text-sm': {},
          },

          '&-medium': {
            /*tw*/ '@apply text-base': {},
          },

          // variant and color variations
          '&-solid': {
            '&-primary': {
              /*tw*/ '@apply transition-colors bg-slate-1 shadow-filled-input outline-none font-inter text-sm font-normal leading-[140%] text-slate-12 placeholder:text-slate-9 hover:cm-input-hover bg-slate-1 focus-within:cm-input-focus':
                {},
            },
          },

          // error variations
          '&-error': {
            /*tw*/ '@apply ring-1 ring-inset border border-red-400 ring-red-400 hover:ring-red-400 focus:ring-red-400':
              {},
          },

          // disabled variations
          '&-disabled': {
            /*tw*/ '@apply bg-gray-100 text-gray-400 placeholder:text-gray-400 cursor-not-allowed hover:ring-gray-400':
              {},
          },

          // field variations
          '&-field': {
            // base styles
            /*tw*/ '@apply w-full px-6 pt-6 pb-12 resize-none rounded-2xl border-none focus:border-none focus-visible:outline-none':
              {},

            '&-small': {
              /*tw*/ '@apply h-[86px]': {},
            },

            '&-medium': {
              /*tw*/ '@apply h-32': {},
            },
          },

          // variant and color variations
          '&-count': {
            /*tw*/ '@apply absolute bottom-6 right-6 leading-[72%]': {},
          },
        },
      }),
    )
  })
}
