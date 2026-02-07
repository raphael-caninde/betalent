import { Icons } from '@clickmax/ui'
import { RadioGroup as RadioGroupPrimitive } from '@headlessui/react'
import useLocale from '@/hook/use-locale'
import { cn } from '@/shared/lib/classnames'

type Props = {
  onChange: (value: string) => void
  items: {
    id: string
    answer: {
      pt: string
      en: string
    }
    icon?: React.ReactNode
    description?: {
      pt: string
      en: string
    }
  }[]
  value: string
}

type LocaleType = 'pt-BR' | 'en-US'

export function RadioGroupKyc({ onChange, items, value }: Props) {
  const { locale } = useLocale() as { locale: LocaleType }

  const locales = {
    'pt-BR': 'pt',
    'en-US': 'en',
  } as const

  return (
    <RadioGroupPrimitive
      value={value}
      onChange={onChange}
      className="flex w-full flex-wrap justify-center gap-4"
    >
      {items.map((valueItem) => (
        <RadioGroupPrimitive.Option
          key={valueItem.id}
          value={valueItem.id}
          className="cursor-pointer"
        >
          {({ active, checked }: { active: boolean; checked: boolean }) => {
            const isChecked = active || checked

            return (
              <div
                className={cn(
                  'flex w-full min-w-[224px] cursor-pointer flex-col items-center justify-between gap-4 rounded-xl bg-[#ffffff63] px-5 py-6 pb-9 shadow-[inset_2px_5px_0px_-2px_rgba(253,255,251,0.80)] outline outline-1 outline-zinc-200 outline-offset-[-1px] backdrop-blur-blur',
                  {
                    'shadow-[inset_2px_5px_0px_-2px_rgba(253,255,251,0.80)] outline outline-1 outline-zinc-200 outline-offset-[-1px] backdrop-blur-blur [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]':
                      isChecked,
                  },
                )}
              >
                {valueItem.icon}
                <div
                  className={cn(
                    'flex flex-col gap-2',
                    valueItem.description ? 'max-w-[216px]' : 'max-w-[141px]',
                  )}
                >
                  <span className="font-inter font-medium text-[#1F2123] text-base leading-tight">
                    {valueItem.answer[locales[locale]]}
                  </span>
                  {valueItem.description && (
                    <span className="font-inter font-normal text-[#565C61] text-sm leading-tight">
                      {valueItem.description[locales[locale]]}
                    </span>
                  )}
                </div>

                <div
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#D7D9DC] bg-white',
                    {
                      'border-[#FFFFFF1F] bg-[#1F2123]': isChecked,
                    },
                  )}
                >
                  <Icons.Check
                    className={cn('hidden h-4 w-4 stroke-white', {
                      block: isChecked,
                    })}
                  />
                </div>
              </div>
            )
          }}
        </RadioGroupPrimitive.Option>
      ))}
    </RadioGroupPrimitive>
  )
}
