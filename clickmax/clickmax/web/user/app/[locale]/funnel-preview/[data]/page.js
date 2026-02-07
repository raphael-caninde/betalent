import { FunnelEditor } from '@/components/organisms/App'
import LZUTF8 from 'lzutf8'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { useLocale } from '@/hooks'

export default async function FunnelPreview ({ params: { data } }) {
  const { getMessages, locale } = useLocale()
  const messages = await getMessages()
  let output

  try {
    const encode = 'Base64'
    output = JSON.parse(
      LZUTF8.decompress(decodeURIComponent(data.replace(/_/g, '/')), {
        inputEncoding: encode,
      })
    )
  } catch (error) {
    notFound()
  }

  if (!output.nodes?.length) {
    notFound()
  }

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <div className="flex overflow-x-hidden min-h-screen xxl:justify-center">
        <div className="w-full">
          <main className="h-full xxl:flex xxl:justify-center">
            <div className="w-full h-full bg-[#fbfbfc]">
              <FunnelEditor.Preview data={output} />
            </div>
          </main>
        </div>
      </div>
    </NextIntlClientProvider>
  )
}
