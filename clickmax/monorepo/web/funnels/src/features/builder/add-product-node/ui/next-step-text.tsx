import { useTranslation } from 'react-i18next'
import { SheetTitle } from '@/shared/ui/sheet'

interface NextStepTextProps {
  title: React.ReactNode
  onChangeClick?: () => void
  hiddenChange?: boolean
  selected?: boolean
}

export function NextStepText({ title, onChangeClick, hiddenChange, selected }: NextStepTextProps) {
  const { t } = useTranslation()
  return (
    <>
      <p className="font-normal font-plus-jakarta-sans text-neutral-base text-sm leading-[16.8px]">
        {t('common.nextStep')}
      </p>
      <div className="mt-2 flex items-center justify-between">
        <SheetTitle>{title}</SheetTitle>
        {!hiddenChange && selected && (
          <button
            type="button"
            className="font-medium text-[#0000ff] text-sm"
            onClick={onChangeClick}
          >
            {t('common.change')}
          </button>
        )}
      </div>
    </>
  )
}
