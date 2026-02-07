import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function emptyBox() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        'empty-box': {
          // base styles
          /*tw*/ '@apply font-manrope my-[142px] flex flex-col items-center justify-center text-center':
            {},

          '&-title': {
            /*tw*/ '@apply text-[40px] font-semibold leading-[48px] -tracking-[0.02em] text-black-base':
              {},
          },
          '&-subtitle': {
            /*tw*/ '@apply mb-8 mt-14 max-w-[594px] text-xl font-semibold leading-[24px] -tracking-[0.02em] text-gray-700':
              {},
          },
          '&-card': {
            /*tw*/ '@apply font-manrope relative w-full max-w-[392px] rounded-2xl bg-white p-6': {},
          },
          '&-card-title': {
            /*tw*/ '@apply text-black-base mb-4 text-xl font-semibold leading-[24px] -tracking-[0.02em]':
              {},
          },
          '&-card-description': {
            /*tw*/ '@apply flex items-center gap-2 text-sm font-normal font-inter leading-[18px] text-[#565C61]':
              {},
          },
          '&-card-badge': {
            /*tw*/ '@apply w-full text-primary-800 absolute right-3 top-3 flex items-center justify-center rounded-lg bg-[#B3FF53] p-3 text-[9px] font-semibold leading-[10px] tracking-[0.16em]':
              {},
          },
        },
      }),
    )
  })
}
