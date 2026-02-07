import { NextIntlClientProvider } from 'next-intl'

import { useLocale } from '@/hooks'
import { cn } from '@/utils/classnames'
import { Toast } from '@/components/atoms'

export default async function LocaleLayout ({ children }) {
  const { getMessages, locale } = useLocale()
  const messages = await getMessages()

  return (
    <div
      className={cn(
        'flex flex-row w-full min-h-screen justify-between'
      )}
    >
      <div className='flex min-h-full w-full flex-col justify-between'>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Toast/>
          {children}
        </NextIntlClientProvider>
      </div>
    </div>
  )
}
