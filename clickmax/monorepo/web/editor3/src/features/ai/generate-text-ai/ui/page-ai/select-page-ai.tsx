import * as Ariakit from '@ariakit/react'
import type { GenerateAiTextBody } from '@clickmax/editor-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { useEditor } from '@grapesjs/react'
import { CheckMarkCircle, ContentChange, StartsLight, Translate } from '@/shared/ui/icons'
import SettingsPageAI from './settings-page-ai'

export type SettingsPageAIFunctionsType = {
  label: string
  type: GenerateAiTextBody['changeType']
  icon: JSX.Element
}

const ListSettingsPageAIFunctions: Array<SettingsPageAIFunctionsType> = [
  {
    label: 'Corrigir ortografia e gramática',
    type: 'correctPage',
    icon: <CheckMarkCircle />,
  },
  { label: 'Traduzir', type: 'translatePage', icon: <Translate /> },
  {
    label: 'Trocar o nicho da página',
    type: 'changeNichePage',
    icon: <ContentChange />,
  },
]

export function SelectPageAI() {
  const editor = useEditor()

  return (
    <Ariakit.PopoverProvider>
      <Ariakit.PopoverDisclosure className="text-gray-300">
        <button className="group flex h-5 min-h-5 w-[91px] min-w-5 items-center justify-center gap-1 self-center rounded align-middle font-manrope font-semibold text-[#494B4F] text-[11px] leading-4 transition-colors hover:text-primary-600 active:bg-gray-200 active:text-primary-600 disabled:pointer-events-none disabled:opacity-50">
          <StartsLight className="h-5 w-5 stroke-black-base active:stroke-primary-600 group-hover:stroke-primary-600" />
          Texto com IA
        </button>
      </Ariakit.PopoverDisclosure>

      <Ariakit.Popover
        className="z-50 w-[320px] rounded-2xl bg-white px-1 py-2 shadow-3xl"
        gutter={14}
        shift={95}
      >
        <h5 className="px-[20px] py-3 font-bold font-manrope text-gray-700 text-sm leading-[19px]">
          Use IA para refinar seus textos
        </h5>
        {ListSettingsPageAIFunctions.map(({ label, type, icon }) => (
          <button
            onClick={() => {
              void NiceModal.show(SettingsPageAI, { editor, type })
            }}
            key={label}
            className="flex h-14 w-full items-center gap-4 rounded px-6 text-start font-medium text-gray-600 text-sm transition-all duration-300 hover:bg-gray-100"
          >
            {icon}
            {label}
          </button>
        ))}
      </Ariakit.Popover>
    </Ariakit.PopoverProvider>
  )
}
