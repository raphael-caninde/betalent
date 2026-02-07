import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function header() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        header: {
          // base styles
          /*tw*/ '@apply flex w-full flex-col px-6 pt-8 pb-6': {},

          '&-base': {
            /*tw*/ '@apply flex w-full items-center justify-between': {},
          },

          '&-content': {
            /*tw*/ '@apply flex w-full items-center justify-between': {},
          },

          '&-tabs': {
            /*tw*/ '@apply flex w-full pt-6': {},
          },

          '&-heading': {
            /*tw*/ '@apply max-w-[800px] flex flex-col gap-1.5 items-start overflow-ellipsis': {},
          },

          '&-navigation': {
            /*tw*/ '@apply text-primary-800 text-base font-semibold leading-[120%] -tracking-[0.64px] font-manrope flex items-center gap-6 pt-[6px]':
              {},
          },

          '&-title': {
            /*tw*/ '@apply max-w-[800px] text-primary-800 text-[32px] font-semibold leading-[120%] -tracking-[0.64px] truncate font-manrope':
              {},
          },

          '&-subtitle': {
            /*tw*/ '@apply text-primary-800 text-[32px] font-semibold leading-[120%] -tracking-[0.64px] font-manrope':
              {},
          },

          '&-description': {
            /*tw*/ '@apply text-gray-800 text-[16px] font-semibold leading-[120%] -tracking-[0.08px] pt-6 max-w-[627px] font-manrope':
              {},
          },

          '&-actions': {
            /*tw*/ '@apply flex items-center gap-6 mb-auto mt-0': {},
          },

          '&-button-group': {
            /*tw*/ '@apply flex items-center justify-center pt-6 pb-2': {},
          },
        },
      }),
    )
  })
}
