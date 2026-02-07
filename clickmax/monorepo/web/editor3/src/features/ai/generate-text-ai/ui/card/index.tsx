import { useEditor } from '@grapesjs/react'
import { ReactTyped } from 'react-typed'

import { cn } from '@/shared/lib/classnames'
import { Button } from '@/shared/ui/button'
import { useGenerateTextAI } from '../../model/use-generate-text-ai'
import type { TextAiFunctionsType } from '..'

export interface CardTextIAProps {
  selectedTypeIA: TextAiFunctionsType
  selectedElementText: HTMLElement
  index?: number
  onClickNewSuggestion?: () => void
}

export const CardTextIA = ({
  selectedTypeIA,
  selectedElementText,
  index = 0,
  onClickNewSuggestion,
}: CardTextIAProps) => {
  const { isFinished, isLoading, response, setIsFinished } = useGenerateTextAI({
    text: selectedElementText?.textContent || '',
    selectedTypeIA,
  })

  const editor = useEditor()

  const handleGetTextIARefresh = () => {
    if (onClickNewSuggestion) {
      setIsFinished(true)
      onClickNewSuggestion()
    }
  }

  const handleChangeText = () => {
    if (selectedElementText && response) {
      selectedElementText.textContent = `${response}`
      editor.select()
    }
  }

  return (
    <div>
      <div className="rounded-2xl bg-[#F8F9FA] pb-6">
        <div className="flex items-center gap-2 px-4 pt-3">
          {selectedTypeIA?.icon}
          <p className="font-manrope font-medium text-gray-800 text-sm leading-normal">
            {selectedTypeIA?.label}
          </p>
        </div>
        <h5
          className={cn(
            'mt-[18px] px-4 pb-[14px] font-manrope font-medium text-base text-gray-800 leading-[21.9px]',
            { 'text-gray-500': isLoading },
          )}
        >
          {isLoading ? (
            <ReactTyped strings={['Aguarde um momento, estou pensando...']} typeSpeed={40} />
          ) : (
            response
          )}
        </h5>

        <div className="flex justify-end gap-4 border-t border-t-gray-200 px-4 pt-[23px]">
          <Button
            className="max-w-[166px] font-manrope font-semibold text-[13px] leading-[15.6px]"
            disabled={isLoading}
            onClick={() => void handleChangeText()}
          >
            Inserir esta sugestão
          </Button>
          {5 - index >= 1 ? (
            <Button
              color="black"
              variant="outline"
              className="flex h-[40px] max-w-[230px] items-center justify-center gap-2 font-manrope font-semibold text-[13px] leading-[15.6px]"
              disabled={isFinished || isLoading}
              onClick={() => void handleGetTextIARefresh()}
            >
              Oferecer outra sugestão
              <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-primary-800 font-bold text-[10px] text-white">
                {5 - index}
              </span>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
