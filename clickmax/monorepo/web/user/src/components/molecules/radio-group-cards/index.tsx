import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { openDeleteCreditCardModal } from '@/store/modals/open-modals'

interface Option {
  id: string
  value: string
  brand: string
  lastDigits: string
  isDefault?: boolean
}

interface RadioGroupCardsProps {
  name: string
  value: Option | null
  options: Option[]
  onChange: (event: { target: { name: string; value: string } }) => void
  disableDelete?: boolean
}

const RadioGroupCards: React.FC<RadioGroupCardsProps> = ({
  name,
  value,
  options,
  onChange,
  disableDelete = false,
}) => {
  const { t: translations } = useTranslation()
  const t = translations('Components.RadioGroupCards', { returnObjects: true })

  return (
    <div className="mb-6 flex flex-wrap gap-6">
      {options.map((option) => (
        // biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
        <div
          key={option.id}
          className="flex min-h-[118px] w-full cursor-pointer gap-4 rounded-2xl border border-details-outline p-6"
          onClick={() => onChange({ target: { name, value: option.value } })}
        >
          <img
            className="max-h-[32px]"
            width={46}
            height={32}
            src={`https://dashboard.mundipagg.com/emb/images/brands/${option?.brand?.toLowerCase()}.jpg`}
            alt={`${option.brand} logo`}
          />
          <div className="w-full text-start">
            <p className="pb-2 font-medium text-black-base text-sm capitalize leading-none">
              {option.brand}
            </p>
            <p className="pb-4 font-medium text-black-base text-sm leading-none">
              • • • • {option.lastDigits}
            </p>
            {!disableDelete && !option.isDefault && (
              // biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
              <p
                className="font-semibold text-error-max text-xs"
                onClick={(e) => {
                  e.stopPropagation()
                  void openDeleteCreditCardModal(option.id)
                }}
              >
                {t.delete}
              </p>
            )}
          </div>
          <div
            className={
              value?.id === option.value
                ? 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-primary-max'
                : 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#D7D9DC]'
            }
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full">
              <i
                className={cn(
                  'block h-[10px] w-[10px] rounded-full',
                  value?.id === option.value && 'bg-primary-ultra',
                )}
              />
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default RadioGroupCards
