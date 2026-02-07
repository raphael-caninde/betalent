import * as Ariakit from '@ariakit/react'
import type { GenerateAiTextBody } from '@clickmax/editor-sdk'
import { useEditor } from '@grapesjs/react'
import { useEffect, useRef, useState } from 'react'
import {
  CheckMarkCircle,
  JustifyLeft1,
  JustifyLeft2,
  MagicWand,
  Microphone,
  StartsLight,
  Translate,
} from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'
import type { CardTextIAProps } from './card'
import { CardTextIA } from './card'

export type TextAiFunctionsType = {
  label: string
  type: GenerateAiTextBody['changeType']
  icon: JSX.Element
}

const ListTextAIFunctions: Array<TextAiFunctionsType> = [
  { label: 'Melhorar escrita', type: 'improve', icon: <MagicWand /> },
  {
    label: 'Corrigir ortografia e gramática',
    type: 'correct',
    icon: <CheckMarkCircle />,
  },
  { label: 'Encurtar', type: 'reduce', icon: <JustifyLeft1 /> },
  { label: 'Alongar', type: 'expand', icon: <JustifyLeft2 /> },
  {
    label: 'Tornar mais persuasivo',
    type: 'persuasive',
    icon: <Microphone />,
  },
  {
    label: 'Traduzir para o inglês',
    type: 'translate',
    icon: <Translate />,
  },
]

export function EditorRteTextIA() {
  const [cardList, setCardList] = useState<Array<CardTextIAProps>>([])
  const [selectedTypeIA, setSelectedTypeIA] = useState<TextAiFunctionsType | undefined>(undefined)
  const [selectedSelectedElement, setSelectedSelectedElement] = useState<HTMLElement | undefined>()
  const cardListContainerRef = useRef<HTMLDivElement>(null)

  const editor = useEditor()

  const handleTextIA = (selectedType: TextAiFunctionsType) => {
    const selectedElement = editor.getSelected()?.getEl()

    if (selectedElement) {
      setSelectedSelectedElement(selectedElement)
      setCardList([
        {
          selectedElementText: selectedElement,
          selectedTypeIA: selectedType,
        },
      ])
    }
  }

  const handleNewTextIA = () => {
    if (selectedSelectedElement && selectedTypeIA) {
      setCardList((prevCardList) => [
        ...prevCardList,
        {
          selectedElementText: selectedSelectedElement,
          selectedTypeIA: selectedTypeIA,
        },
      ])
    }
  }

  useEffect(() => {
    const scrollDown = () => {
      if (cardListContainerRef.current) {
        cardListContainerRef.current.scrollTop = cardListContainerRef.current.scrollHeight
      }
    }

    const timeoutId = setTimeout(scrollDown, 100)

    return () => clearTimeout(timeoutId)
  }, [cardList])

  return (
    <li className="relative flex w-[128px] justify-center rounded-l-2xl px-3 py-3 hover:bg-black-base">
      <Ariakit.PopoverProvider>
        <Ariakit.PopoverDisclosure className="text-gray-300">
          <Tooltip message="Reescrever com IA">
            <button className="flex w-full gap-2 font-bold text-base text-gray-100 leading-[22px]">
              <StartsLight className="stroke-gray-100" /> Pedir à IA
            </button>
          </Tooltip>
        </Ariakit.PopoverDisclosure>

        <Ariakit.Popover
          className="w-[320px] rounded-2xl bg-white px-1 py-2 shadow-3xl"
          gutter={14}
          shift={95}
        >
          <h5 className="px-[20px] py-3 font-bold font-manrope text-gray-700 text-sm leading-[19px]">
            Use IA para editar ou revisar seus textos
          </h5>
          {ListTextAIFunctions.map(({ label, type, icon }) => (
            <button
              onClick={() => {
                setSelectedTypeIA({ label, type, icon })
                handleTextIA({ label, type, icon })
              }}
              key={label}
              className="flex h-14 w-full max-w-[300px] items-center gap-4 rounded px-6 text-start font-medium text-gray-600 text-sm hover:bg-gray-100"
            >
              {icon}
              {label}
            </button>
          ))}
        </Ariakit.Popover>
      </Ariakit.PopoverProvider>

      <Ariakit.PopoverProvider open={!!selectedTypeIA}>
        <Ariakit.PopoverDisclosure />
        <Ariakit.Popover
          className="pointer-events-[all] w-[620px] rounded-2xl bg-white shadow-3xl"
          gutter={14}
          shift={195}
        >
          <div>
            <div className="flex gap-2 border-[#D9D9D9] border-b pt-[17px] pr-5 pb-[14px] pl-6">
              <StartsLight className="stroke-gray-800 text-gray-800" />
              <h6 className="font-bold font-manrope text-base text-gray-800 leading-normal">
                Revisando e editando seu texto com IA
              </h6>
            </div>
          </div>
          <div
            className="flex max-h-[504px] min-h-[160px] flex-col gap-6 overflow-y-scroll px-6 py-6"
            onWheel={(e) => e.stopPropagation()}
            ref={cardListContainerRef}
          >
            {cardList.map((card, index) => (
              <CardTextIA
                key={index}
                {...card}
                index={index}
                onClickNewSuggestion={() => {
                  handleNewTextIA()
                  return
                }}
              />
            ))}
          </div>
        </Ariakit.Popover>
      </Ariakit.PopoverProvider>
    </li>
  )
}
