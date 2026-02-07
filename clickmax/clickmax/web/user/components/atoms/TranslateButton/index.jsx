import { useLocale } from '@/hooks'
import { cn } from '@/utils/classnames'
import { handleLanguageChange } from '@/utils/handleLanguageChange'
import { Dropdown } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
export default function TranslateButton () {
  const t = useTranslations('Auth.Footer')
  const buttonStyles = 'text-xs font-regular text-text-lighter'
  const { locale } = useLocale()
  return (
        <Dropdown.Root>
        <Dropdown.Trigger>
          <button
            className={buttonStyles}
          >
            {t('translate')}
          </button>
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Content
            sideOffset={10}
            align={'center'}
            className="rounded-2xl min-w-[191px] z-[200] p-0 gap-0 justify-start"
          >
              <button
                onClick={() => handleLanguageChange('pt')}
                className={cn(buttonStyles, 'p-4 rounded-2xl text-left', locale === 'pt' && 'bg-gray-100')}
              >
                🇧🇷 Português (PTBR)
              </button>
              <button
                onClick={() => handleLanguageChange('en')}
                className={cn(buttonStyles, 'p-4 rounded-2xl text-left', locale === 'en' && 'bg-gray-100')}
              >
                🇺🇸 English (EN)
              </button>
          </Dropdown.Content>
        </Dropdown.Portal>
      </Dropdown.Root>
  )
}
