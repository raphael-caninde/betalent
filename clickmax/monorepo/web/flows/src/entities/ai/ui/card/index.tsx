import { Button } from '@clickmax/ui'
import { useEffect } from 'react'
import { ReactTyped } from 'react-typed'
import type { TextAiFunctionsType } from '@/entities/ai/model/text-ai-helpers'
import { cn } from '@/shared/lib/classnames'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { editorRepository } from '../../api/editor-repository'

export interface CardTextIAProps {
  selectedType: TextAiFunctionsType
  selectedText: string
  disableNewSuggestion: boolean
  index?: number
  onClickNewSuggestion(): void
  onSuggestionSelected(text: string): void
}

export const CardTextIA = ({
  selectedType,
  selectedText,
  index = 0,
  disableNewSuggestion,
  onClickNewSuggestion,
  onSuggestionSelected,
}: CardTextIAProps) => {
  const { isPending, data, mutate } = editorRepository.useGenerateAiText()

  useEffect(() => {
    mutate({
      data: {
        input: selectedText,
        changeType: selectedType.type,
      },
    })
  }, [])

  const handleSelectSuggestion = () => {
    data && onSuggestionSelected(data)
  }

  const { t } = useLocalTranslation('entities.ai.card')

  return (
    <div className="rounded-2xl bg-[#F8F9FA] pb-6">
      <div className="flex items-center gap-2 px-4 pt-3">
        {selectedType.icon}
        <p className="font-manrope font-medium text-gray-800 text-sm leading-normal">
          {selectedType.label}
        </p>
      </div>
      <h5
        className={cn(
          'mt-[18px] px-4 pb-[14px] font-manrope font-medium text-base text-gray-800 leading-[21.9px]',
          { 'text-gray-500': isPending },
        )}
      >
        {isPending ? <ReactTyped strings={[t('waitForResponse')]} typeSpeed={40} /> : data}
      </h5>

      <div className="flex justify-end gap-4 border-t border-t-gray-200 px-4 pt-[23px]">
        <Button
          className="max-w-[166px] font-manrope font-semibold text-[13px] leading-[15.6px]"
          disabled={isPending}
          onClick={handleSelectSuggestion}
        >
          {t('insertSuggestion')}
        </Button>
        {index < 5 ? (
          <Button
            color="black"
            variant="outlined"
            className="flex h-[40px] max-w-[230px] items-center justify-center gap-2 font-manrope font-semibold text-[13px] leading-[15.6px]"
            disabled={isPending || disableNewSuggestion}
            onClick={onClickNewSuggestion}
          >
            {t('offerNewSuggestion')}
            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-primary-800 font-bold text-[10px] text-white">
              {5 - index}
            </span>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
