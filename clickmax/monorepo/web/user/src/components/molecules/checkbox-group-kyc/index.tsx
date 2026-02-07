import { Icons } from '@clickmax/ui'
import { useEffect, useState } from 'react'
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

export default function CheckboxGroupKyc({ onChange, items, value }: Props) {
  const [valueChecked, setValuesChecked] = useState<string[]>()
  const { locale } = useLocale() as { locale: LocaleType }

  const locales = {
    'pt-BR': 'pt',
    'en-US': 'en',
  } as const

  useEffect(() => {
    setValuesChecked(value?.split(','))
  }, [value])

  return (
    <div className={cn('flex w-full max-w-[480px] flex-col gap-4')}>
      {items.map((valueItem) => {
        const isChecked = valueChecked?.includes(valueItem.id)

        return (
          <div key={valueItem.id} className="flex">
            <input
              type="checkbox"
              name="test"
              checked={isChecked}
              value={valueItem.id}
              id={valueItem.id}
              className="hidden h-0 w-0"
              onChange={() => {
                onChange(valueItem.id)
              }}
            />

            <label
              className={cn(
                'flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-[#ffffff63] px-5 py-[18px] shadow-[inset_2px_5px_0px_-2px_rgba(253,255,251,0.80)] outline outline-1 outline-zinc-200 outline-offset-[-1px] backdrop-blur-blur md:gap-6',
                {
                  'shadow-[inset_2px_5px_0px_-2px_rgba(253,255,251,0.80)] outline outline-1 outline-zinc-200 outline-offset-[-1px] backdrop-blur-blur [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]':
                    isChecked,
                },
              )}
              htmlFor={valueItem.id}
            >
              {valueItem.icon}
              <div className="flex w-full flex-col gap-1 text-start">
                <span className="flex-1 font-inter font-normal text-[#1F2123] text-base leading-tight">
                  {valueItem.answer[locales[locale]]}
                </span>
                {valueItem.description && (
                  <span className="flex-1 font-inter font-normal text-[#565C61] text-sm leading-tight">
                    {valueItem.description[locales[locale]]}
                  </span>
                )}
              </div>
              <div
                className={cn(
                  'flex h-5 min-w-5 items-center justify-center rounded-[4px] border-2 border-[#D7D9DC] bg-[#f0f2f8]',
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
            </label>
          </div>
        )
      })}
    </div>
  )
}
