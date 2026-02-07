import { NextIntlClientProvider } from 'next-intl'

import { useLocale } from '@/hooks'
import { Toast } from '@/components/atoms'
import { Sidebar, TopBar } from '@/components/molecules'
import { CopyrightFooter, TermsAndPolicies } from '@/components/organisms/App'
import AlertContactModal from '@/components/molecules/Sidebar/AlertContactModal'
import AlertWAInstancesModal from '@/components/molecules/Sidebar/AlertWAInstancesModal'

export default async function RootLayout ({ children }) {
  const { getMessages, locale } = useLocale()
  const messages = await getMessages()

  return (
    <>
      {/* <ElevioHandler /> */}
      <NextIntlClientProvider locale={locale} messages={messages}>
        <div className="flex min-h-screen xxl:justify-center relative" id="main-container">
          <div id="dropdown-portal" className='relative'></div>
          <Toast/>
          <AlertContactModal />
          <AlertWAInstancesModal />
          <Sidebar messages={messages.Sidebar} />
          <TermsAndPolicies.Modal />
          <div className="w-full">
            <main className="h-full flex flex-col items-center relative bg-gray-base">
              <TopBar />
              {children}
            </main>
          </div>
          <CopyrightFooter />
        </div>
      </NextIntlClientProvider>
    </>
  )
}
