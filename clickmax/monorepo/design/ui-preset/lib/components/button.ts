import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function button() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        btn: {
          // base styles
          /*tw*/ '@apply rounded-full w-full max-w-max font-inter font-medium cursor-pointer hover:opacity-90':
            {},

          // size variations
          '&-small': {
            /*tw*/ '@apply p-3 [&:has(svg)]:pl-6 text-sm': {},
          },

          '&-large': {
            /*tw*/ '@apply flex justify-center items-center min-w-[288px] h-[52px] p-3 [&:has(svg)]:pl-6 text-sm -tracking-[.07px]':
              {},
          },

          // variant and color variations
          '&-solid': {
            '&-primary': {
              /*tw*/ '@apply text-slate-12 cm-btn-fancy-green hover:cm-btn-fancy-green-hover shadow-button-fancy-green border-t-[1.5px] border-t-green-base/[.12]':
                {},
            },
          },

          '&-ghost': {
            /*tw*/ '@apply bg-[#000000]/[.04]': {},
          },

          '&-outlined': {
            /*tw*/ '@apply ring-1 ring-inset ring-gray-400 bg-white text-black-base border-none':
              {},
          },

          '&-blue': {
            /*tw*/ '@apply bg-primary-800 text-white': {},
          },

          '&-black': {
            /*tw*/ '@apply bg-[#1F2123] text-white shadow-[0px_0px_0px_1px_rgba(0,0,0,0.72),_0px_1px_2px_0px_rgba(0,0,0,0.16)]':
              {},
          },

          '&-red': {
            /*tw*/ '@apply bg-[#FF0052] text-white hover:bg-[#ff0048]': {},
          },

          // disabled variations
          '&-disabled': {
            /*tw*/ '@apply bg-gray-100 text-gray-500 cursor-not-allowed ring-1 ring-inset ring-gray-300 hover:bg-gray-100 border-none hover:border-none shadow-none':
              {},
          },

          '&-disabled-2': {
            /*tw*/ '@apply text-gray-500 cursor-not-allowed ring-1 ring-inset ring-gray-300 hover:cursor-not-allowed hover:opacity-90':
              {},
          },

          // gradients
          '&-fancy-green': {
            /*tw*/ '@apply bg-gradient-to-b from-white/[.16] to-white/[.0] bg-yellow-base': {},
          },

          '&-fancy-green-hover': {
            /*tw*/ '@apply bg-gradient-to-b from-white/[.16] to-white/[.0] bg-yellow-hover': {},
          },

          '&-neutral': {
            /*tw*/ '@apply bg-gradient-to-b from-white/[.0] to-white/[.10] bg-slate-12': {},
          },

          '&-float-neutral': {
            /*tw*/ '@apply bg-gradient-to-b from-white/[.05] to-white/[.0] from-10% to-100% bg-white/[.10]':
              {},
          },
        },
      }),
    )
  })
}
