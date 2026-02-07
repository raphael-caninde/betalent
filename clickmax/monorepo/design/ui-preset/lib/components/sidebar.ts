import plugin from 'tailwindcss/plugin'
import { addPrefixIntoComponent } from '../helpers/prefix'

export function sidebar() {
  return plugin(({ addComponents }) => {
    addComponents(
      addPrefixIntoComponent({
        sidebar: {
          // base styles
          /*tw*/ '@apply shadow-custom-shadow absolute h-screen w-[120px] overflow-hidden bg-white py-8 pl-6 transition-all duration-700 ease-in data-[open="true"]:w-[304px]':
            {},
        },
      }),
    )
  })
}
