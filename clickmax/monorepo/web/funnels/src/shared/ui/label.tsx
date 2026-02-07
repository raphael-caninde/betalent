import { Label as ClimaxLabel } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'

type LabelProps = React.ComponentProps<typeof ClimaxLabel>

export function Label({ children, optional, ...props }: LabelProps & { optional?: boolean }) {
  const { t } = useTranslation()
  const commonTranslations = t('common', { returnObjects: true })

  return (
    <ClimaxLabel
      className="!border-[#DEE0E2] flex gap-2 font-inter font-semibold text-[#565C61] text-sm leading-[20px]"
      {...props}
    >
      {children}

      {optional && (
        <p className="font-inter font-medium text-neutral-base text-sm leading-[150%]">
          {commonTranslations.optional}
        </p>
      )}
    </ClimaxLabel>
  )
}
