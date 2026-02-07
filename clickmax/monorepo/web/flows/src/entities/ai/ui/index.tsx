import type { ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { TextAiFunctionsType } from '@/entities/ai/model/text-ai-helpers'
import { CardTextIA } from '@/entities/ai/ui/card'
import { cn } from '@/shared/lib/classnames'
import i18n from '@/shared/lib/i18n'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import {
  CheckMarkCircle,
  JustifyLeft1,
  JustifyLeft2,
  MagicWand,
  Microphone,
  StarlightIcon,
  Translate,
} from '@/shared/ui/icons'
import * as Popover from '@/shared/ui/popover'

const tFunctions = i18n.t('entities.ai.functions')
const ListTextAIFunctions: Array<TextAiFunctionsType> = [
  { label: tFunctions.improve, type: 'improve', icon: <MagicWand /> },
  {
    label: tFunctions.correct,
    type: 'correct',
    icon: <CheckMarkCircle />,
  },
  { label: tFunctions.reduce, type: 'reduce', icon: <JustifyLeft1 /> },
  { label: tFunctions.expand, type: 'expand', icon: <JustifyLeft2 /> },
  {
    label: tFunctions.persuasive,
    type: 'persuasive',
    icon: <Microphone />,
  },
  {
    label: tFunctions.translate,
    type: 'translate',
    icon: <Translate />,
  },
]

interface GenerateAiTextPopoverProps {
  children: ReactNode
  selectedText: string
  onSuggestionSelected(text: string): void
}

export function GenerateAiTextPopover({
  children,
  selectedText,
  onSuggestionSelected,
}: GenerateAiTextPopoverProps) {
  const [open, setOpen] = useState(false)
  const [selectedType, setSelectedType] = useState<TextAiFunctionsType>()
  const [retries, setRetries] = useState(0)
  const cardListContainerRef = useRef<HTMLDivElement>(null)

  function handleNewTextIA() {
    if (!selectedText) return

    setRetries((r) => Math.min(6, r + 1))
  }

  function handleSelectType(type: TextAiFunctionsType) {
    if (!selectedText) return

    setSelectedType(type)
    setRetries(1)
  }

  useEffect(() => {
    const scrollDown = () => {
      if (cardListContainerRef.current) {
        cardListContainerRef.current.scrollTop = cardListContainerRef.current.scrollHeight
      }
    }

    const timeoutId = setTimeout(scrollDown, 100)

    return () => clearTimeout(timeoutId)
  }, [retries])

  const cards = useMemo(() => Array.from({ length: retries }), [retries])

  function handleChangeOpen(isOpen: boolean) {
    setOpen(isOpen)

    if (isOpen) return

    setRetries(0)
    setSelectedType(undefined)
  }

  function handleSelectSuggestion(text: string) {
    onSuggestionSelected(text)
    handleChangeOpen(false)
  }

  const { t } = useLocalTranslation('entities.ai')

  return (
    <Popover.Popover open={open} onOpenChange={handleChangeOpen}>
      <Popover.PopoverTrigger asChild>{children}</Popover.PopoverTrigger>

      <Popover.PopoverContent
        className={cn(
          'rounded-2xl bg-white shadow-3xl',
          !selectedType ? 'w-[320px] px-1 py-2' : 'pointer-events-[all] w-[520px]',
        )}
        align="start"
      >
        {!selectedType ? (
          <>
            <h5 className="px-[20px] py-3 font-bold font-manrope text-gray-700 text-sm leading-[19px]">
              {t('functionsTitle')}
            </h5>

            {ListTextAIFunctions.map(({ label, type, icon }) => (
              <button
                type="button"
                onClick={() => handleSelectType({ label, type, icon })}
                key={label}
                className="flex h-14 w-full max-w-[300px] items-center gap-4 rounded px-6 text-start font-medium text-gray-600 text-sm hover:bg-gray-100"
              >
                {icon}
                {label}
              </button>
            ))}
          </>
        ) : (
          <>
            <div>
              <div className="flex gap-2 border-[#D9D9D9] border-b pt-[17px] pr-5 pb-[14px] pl-6">
                <StarlightIcon className="stroke-gray-800 text-gray-800" />
                <h6 className="font-bold font-manrope text-base text-gray-800 leading-normal">
                  {t('reviewingAndEditting')}
                </h6>
              </div>
            </div>
            <div
              className="flex max-h-[350px] min-h-[160px] flex-col gap-6 overflow-y-scroll px-6 py-6"
              onWheel={(e) => e.stopPropagation()}
              ref={cardListContainerRef}
            >
              {cards.map((_, index) => (
                <CardTextIA
                  key={index}
                  index={index}
                  selectedText={selectedText}
                  selectedType={selectedType}
                  disableNewSuggestion={index < retries - 1}
                  onSuggestionSelected={handleSelectSuggestion}
                  onClickNewSuggestion={handleNewTextIA}
                />
              ))}
            </div>
          </>
        )}
      </Popover.PopoverContent>
    </Popover.Popover>
  )
}
