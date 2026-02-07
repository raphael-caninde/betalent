import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function input() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        input: {
          // base styles
          /*tw*/ '@apply flex w-full items-center rounded-[14px] hover:cm-input-hover bg-slate-1 focus-within:cm-input-focus':
            {},

          '&-hover': {
            /*tw*/ '@apply shadow-hover-input': {},
          },

          '&-focus': {
            /*tw*/ '@apply shadow-focus-input': {},
          },

          // size variations
          '&-small': {
            /*tw*/ '@apply px-6 py-3': {},
          },

          '&-medium': {
            /*tw*/ '@apply px-6 py-3 text-sm min-h-[56px]': {},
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
            /*tw*/ '@apply border-[1px] border-red-400 hover:border-red-400 focus:border-red-400':
              {},
          },

          '&-off-shadows': {
            /*tw*/ '@apply shadow-none focus-within:shadow-none hover:shadow-none': {},
          },

          '&-adornment-wrapper': {
            /*tw*/ '@apply cm-input-solid-primary px-6 data-[error="true"]:cm-input-error data-[disabled="true"]:cm-input-disabled rounded-[14px]':
              {},
          },

          // adornment
          '&-adornment': {
            // base styles
            /*tw*/ '@apply flex items-center bg-slate-1 justify-center rounded-[14px] data-[side="left"]:rounded-e-none data-[side="left"]:border-r-0 data-[side="left"]:pr-2 data-[side="right"]:rounded-s-none data-[side="right"]:border-l-0 data-[side="right"]:pl-2 data-[error="true"]:border-red-400':
              {},
          },

          // disabled variations
          '&-disabled': {
            /*tw*/ '@apply bg-gray-100 text-gray-400 placeholder:text-gray-400 cursor-not-allowed hover:ring-gray-400':
              {},
          },
          // password input
          '&-password': {
            /*tw*/ '@apply cm-input-solid-primary data-[error="true"]:cm-input-error data-[disabled="true"]:cm-input-disabled rounded-[14px]':
              {},
          },

          // otp input
          '&-otp': {
            '&-container': {
              /*tw*/ '@apply flex items-center gap-2': {},
            },
            '&-content': {
              /*tw*/ '@apply disabled:cursor-not-allowed': {},
            },
            '&-group': {
              /*tw*/ '@apply flex w-full items-center justify-stretch gap-2': {},
            },
            '&-slot': {
              /*tw*/ '@apply relative flex h-[44px] w-full items-center justify-center text-[#565C61] text-base font-semibold leading-tight data-[placeholder=true]:text-[#DEE0E2] rounded-lg border-none px-4 py-3 outline outline-1 outline-[#000]/10 outline-offset-[-1px] transition-all data-[active=true]:ring-[3px]':
                {},
            },
          },
        },
      }),
    )
  })
}
