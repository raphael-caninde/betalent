import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function badgeIcon() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        'badge-icon': {
          // base styles
          /*tw*/ '@apply relative overflow-hidden rounded-full': {},

          '&-content': {
            /*tw*/ '@apply -translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 flex items-center justify-center overflow-hidden rounded-full outline outline-[1.50px]':
              {},
          },

          '&-bg': {
            /*tw*/ '@apply absolute inset-0 z-[1] bg-gradient-to-b from-transparent': {},
          },

          '&-bg-icon': {
            /*tw*/ '@apply absolute inset-0 z-[0]': {},
          },

          '&-icon': {
            /*tw*/ '@apply z-[1]': {},
          },

          // '&-small': {
          //   /*tw*/ '@apply': {},
          // },

          // '&-medium': {
          //   /*tw*/ '@apply': {},
          // },

          '&-large': {
            /*tw*/ '@apply h-10 min-w-10': {},
          },

          '&-large [data-type="content"]': {
            /*tw*/ '@apply size-7': {},
          },

          '&-large [data-type="icon"]': {
            /*tw*/ '@apply size-4': {},
          },

          '&-light': {
            /*tw*/ '@apply [background:_radial-gradient(ellipse_93.95%_51.57%_at_69.21%_110.71%,_rgba(254,_255,_228,_0.20)_0%,_rgba(212,_255,_0,_0)_100%)]':
              {},
          },

          '&-dark': {
            /*tw*/ '@apply [background:_radial-gradient(100%_100%_at_100%_100%,_rgba(212,_255,_0,_0.04)_0%,_rgba(212,_255,_0,_0.00)_100%),_rgba(255,_255,_255,_0.02)]':
              {},
          },

          '&-light [data-type="content"]': {
            /*tw*/ '@apply bg-[#FCFCFD] outline-white/10 shadow-[0px_1px_4px_0px_rgba(28,32,36,0.15),_0px_6px_12px_0px_rgba(28,32,36,0.08),_inset_0px_1.5px_0px_0px_rgba(255,255,255,1.00)]':
              {},
          },

          '&-dark [data-type="content"]': {
            /*tw*/ '@apply bg-[#000] outline-[#3A3D41]': {},
          },

          '&-light [data-type="bg"]': {
            /*tw*/ '@apply to-[#F4F5F5]/[74%] to-[60%]': {},
          },

          '&-dark [data-type="bg"]': {
            /*tw*/ '@apply to-[#000] to-[60%]': {},
          },

          '&-light [data-type="bg-icon"]': {
            /*tw*/ '@apply text-[#E1E3E4]': {},
          },

          '&-dark [data-type="bg-icon"]': {
            /*tw*/ '@apply text-[#36393D]': {},
          },

          '&-light [data-type="icon"]': {
            /*tw*/ '@apply text-[#313335]': {},
          },

          '&-dark [data-type="icon"]': {
            /*tw*/ '@apply text-[#D4FF00]': {},
          },
        },
      }),
    )
  })
}
