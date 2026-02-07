import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function select() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        select: {
          '&-button': {
            /*tw*/ '@apply flex w-full justify-between gap-1 rounded-lg border border-[gray-300] px-4 py-2 data-[error="true"]:border-red-400 data-[disabled="true"]:cursor-not-allowed':
              {},
          },
          '&-text-button': {
            /*tw*/ '@apply font-manrope text-black-base flex w-full truncate text-sm font-medium':
              {},
          },
          '&-item': {
            /*tw*/ '@apply font-manrope text-black-base w-full rounded truncate text-sm font-medium bg-inherit transition-colors data-[state="selected"]:bg-gray-100':
              {},
          },
          '&-list': {
            /*tw*/ '@apply absolute z-40 max-h-44 w-full cursor-pointer overflow-x-hidden rounded-lg rounded-t-none border border-t-0 border-[gray-300] px-1 pb-1 data-[error="true"]:border-red-400':
              {},
            '&::-webkit-scrollbar': {
              width: '5px',
              height: '8px',
              marginRight: '10px',
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: 'transparent',
              borderRadius: '5px',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#D7DDE6',
              borderRadius: '100px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              backgroundColor: 'transparent',
            },
          },
        },
      }),
    )
  })
}
