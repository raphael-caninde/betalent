import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function internationalPhoneInput() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        'international-phone-input': {
          // adornment
          '&-adornment': {
            // base styles
            /*tw*/ '@apply flex items-center justify-center rounded-[32px] border border-gray-400 bg-gray-100 pb-0 pt-0 data-[side="left"]:rounded-e-none data-[side="left"]:border-r-0 data-[side="left"]:pl-5 data-[side="left"]:pr-0':
              {},
          },

          '&-item': {
            /*tw*/ '@apply flex font-manrope text-black-base w-full rounded-2xl truncate text-sm font-medium bg-inherit items-center justify-between gap-3 py-4 pl-5 pr-5 transition-colors data-[state="selected"]:bg-gray-100':
              {},
          },
        },
      }),
    )
  })
}
