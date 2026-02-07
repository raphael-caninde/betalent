import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

interface TabItemProps {
  name: string
  onClick: () => void
  IsFinished?: boolean
  isSelected?: boolean
}

const TabItem = ({ name, onClick, IsFinished, isSelected }: TabItemProps) => {
  return (
    <button type="button" className="flex w-full flex-col gap-2" onClick={onClick}>
      <p
        className={cn(
          'w-full font-bold font-plus-jakarta-sans text-neutral-base text-sm leading-[120%]',
          {
            'text-[#03A0F0]': isSelected,
          },
        )}
      >
        {name}
      </p>
      <div
        className={cn('h-2 w-full rounded-2xl', {
          'bg-[#8DEB00]': IsFinished,
          'bg-[#03A0F0]': isSelected,
          'bg-[repeating-linear-gradient(124deg,_#00000014_1px,_transparent_2px,_transparent_5px)]':
            !IsFinished && !isSelected,
        })}
      />
    </button>
  )
}

interface TabConditionalSelectorProps {
  selectedStep: number
  setSelectedStep: (value: number) => void
}

const TabConditionalSelector = ({ selectedStep, setSelectedStep }: TabConditionalSelectorProps) => {
  const { t } = useTranslation()

  const steps = [
    t('chooseConditional.tabStep.step1'),
    t('chooseConditional.tabStep.step2'),
    t('chooseConditional.tabStep.step3'),
    t('chooseConditional.tabStep.review'),
  ]
  return (
    <div className="flex gap-1">
      {steps.map((step, index) => (
        <TabItem
          key={step}
          name={step}
          onClick={() => {
            if (index <= selectedStep) {
              setSelectedStep(index)
            }
          }}
          IsFinished={index < selectedStep}
          isSelected={index === selectedStep}
        />
      ))}
    </div>
  )
}

export default TabConditionalSelector
