import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function table() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        table: {
          '&-container': {
            /*tw*/ '@apply w-full overflow-auto rounded-lg': {},
          },
          '&-root': {
            /*tw*/ '@apply h-full w-full table-auto overflow-auto relative': {},
          },
          '&-header': {
            /*tw*/ '@apply h-full w-full table-auto': {},
          },
          '&-row': {
            /*tw*/ '@apply flex h-full items-stretch rounded-lg border-none': {},
          },
          '&-header-cell': {
            /*tw*/ '@apply flex w-full items-center p-4 text-start font-inter font-semibold text-[#1F2123] text-xs leading-tight first:rounded-l-lg last:rounded-r-lg':
              {},
          },
          '&-body': {
            /*tw*/ '@apply h-full w-full table-auto': {},
          },
          '&-body-cell': {
            /*tw*/ '@apply flex w-full items-center overflow-hidden p-4 font-medium text-gray-700 text-sm first:rounded-l-lg last:rounded-r-lg':
              {},
          },
        },
      }),
    )
  })
}
