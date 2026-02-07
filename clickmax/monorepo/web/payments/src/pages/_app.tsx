import '@/shared/global.css'
import 'tailwindcss/tailwind.css'

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Checkout desc',
}

import { FingerprintJSPro, FpjsProvider } from '@fingerprintjs/fingerprintjs-pro-react'
import type { Metadata } from 'next'
import type { AppProps } from 'next/app'
import { Manrope } from 'next/font/google'
import Head from 'next/head'
import TanstackProvider from '@/providers/tanstack-provider'

const manrope = Manrope({
  weight: ['200', '300', '400', '500', '600', '700', '800'],
  style: ['normal'],
  subsets: ['latin'],
})

export default function App({ Component, pageProps }: AppProps) {
  return (
    <main className={manrope.className}>
      <FpjsProvider
        loadOptions={{
          apiKey: process.env.NEXT_PUBLIC_FINGERPRINT || '',
          endpoint: ['https://metrics.clickmax.io', FingerprintJSPro.defaultEndpoint],
          scriptUrlPattern: [
            'https://metrics.clickmax.io/web/v<version>/<apiKey>/loader_v<loaderVersion>.js',
            FingerprintJSPro.defaultScriptUrlPattern,
          ],
        }}
      >
        <TanstackProvider>
          <Head>
            <title>Checkout</title>
          </Head>
          <Component {...pageProps} />
        </TanstackProvider>
      </FpjsProvider>
    </main>
  )
}
