import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function tabs() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        tabs: {
          '&-group': {
            /*tw*/ '@apply font-manrope flex w-full bg-transparent overflow-hidden': {},
          },
          '&-item': {
            /*tw*/ '@apply relative text-lg flex justify-center font-semibold leading-[100%] tracking-tighter text-slate-9 data-[state="true"]:text-slate-12 bg-[#F0F0F3] data-[state="true"]:bg-[#FAFAFC] border-t border-[#E8E8EC] data-[state="true"]:border-[#FFFFFF] py-[21px] w-[233px] rounded-ss-3xl rounded-se-[23px] text-center data-[state="false"]:shadow-[1px_-0.2px_0.3px_0px_rgba(14,_18,_27,_0.1)] after:content-[""] after:absolute after:top-[31px] after:right-[-26px] data-[state="true"]:after:right-[-27px] after:h-[66px] after:w-[82px] after:bg-[#F0F0F3] data-[state="true"]:after:bg-[#FAFAFC] after:rotate-[65deg] after:z-10 after:border-[#0e121b0d] after:shadow-[1px_-0.2px_0.3px_0px_rgba(14,_18,_27,_0.1)]':
              {},
          },
        },
      }),
    )
  })
}
