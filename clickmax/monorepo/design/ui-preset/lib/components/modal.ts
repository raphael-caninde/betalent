import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function modal() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        modal: {
          '&-trigger': {
            /*tw*/ '@apply focus-visible:outline-none': {},
          },
          '&-content': {
            /*tw*/ '@apply flex flex-col data-[state=open]:animate-contentShow bg-white min-w-[400px] max-w-[400px] p-8 rounded-2xl items-center fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] focus:outline-none z-[110]':
              {},
          },
          '&-overlay': {
            /*tw*/ '@apply data-[state=open]:animate-overlayShow fixed inset-0 bg-[#262e3dcc] backdrop-blur-[2px] transition-opacity z-[105]':
              {},
          },
          '&-title': {
            /*tw*/ '@apply font-manrope text-xl text-black-base font-semibold -tracking-[0.4px] leading-[120%] text-center':
              {},
          },
          '&-description': {
            /*tw*/ '@apply font-manrope text-sm text-black-base font-semibold -tracking-[0.7px] leading-[120%] text-center':
              {},
          },
        },
      }),
    )
  })
}
