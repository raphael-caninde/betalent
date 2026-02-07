import '../../styles/globals.css'
import '../../styles/tailwind-input.css'

import { notFound } from 'next/navigation'
import { manrope } from '@/styles/fonts'
import { useLocale } from '@/hooks'
import Script from 'next/script'
import { ChatbaseScript } from '@/components/atoms'
import { PHProvider } from '../providers'
import dynamic from 'next/dynamic'

const PostHogPageView = dynamic(() => import('../posthog-page-view'), {
  ssr: false,
})

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: {
      template: '%s | Clickmax',
      description: messages.Meta.description
    }
  }
}

export default function LocaleLayout ({ children, params, ...props }) {
  const { locale } = useLocale()

  // Show a 404 error if the user requests an unknown locale
  if (params.locale !== locale) {
    notFound()
  }

  return (
    <html className={manrope.className} suppressHydrationWarning={true} lang={locale}>
      <PHProvider>
        {/* HTML Meta Tags */}
        <title>Clickmax</title>
        <meta name="description" content="Converta seus visitantes online em clientes pagantes reais. Sites; Cursos online. Transforme seu conhecimento, paixão ou experiência em receita." />

        {/* Facebook Meta Tags */}
        <meta property="og:url" content="https://app.clickmax.io" />
        <meta property="og:title" content="Clickmax" />
        <meta property="og:description" content="Converta seus visitantes online em clientes pagantes reais. Sites; Cursos online. Transforme seu conhecimento, paixão ou experiência em receita." />
        <meta property="og:image" content="https://imgur.com/Vg2hfkD" />

        {/* Twitter Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="app.clickmax.io" />
        <meta property="twitter:url" content="https://app.clickmax.io" />
        <meta name="twitter:title" content="Clickmax" />
        <meta name="twitter:description" content="Converta seus visitantes online em clientes pagantes reais. Sites; Cursos online. Transforme seu conhecimento, paixão ou experiência em receita." />
        <meta name="twitter:image" content="https://imgur.com/Vg2hfkD" />

        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/android-chrome-512x512.png" />

        <head>
          <Script src="//embed.typeform.com/next/embed.js" async />
          <Script type="text/javascript" id='pendo' src='https://cdn.pendo.io/agent/static/77c6c56e-228f-4a72-5fe1-0d0bb558e63c/pendo.js'/>

          {process.env.CLICKMAX_ENV !== 'dev' && (
            <>
              <ChatbaseScript />
              <Script id="cookieyes" type="text/javascript" src="https://cdn-cookieyes.com/client_data/7870cf78a9b6793bca3b2f62/script.js" />
              <Script id="hotjar_script">
                {'(function(h,o,t,j,a,r){ h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)}; h._hjSettings={hjid:3553667,hjsv:6}; a=o.getElementsByTagName(\'head\')[0]; r=o.createElement(\'script\');r.async=1; r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv; a.appendChild(r); })(window,document,\'https://static.hotjar.com/c/hotjar-\',\'.js?sv=\');'}
              </Script>
              <Script async src="https://www.googletagmanager.com/gtag/js?id=G-1HYWCTG6MM" />
              <Script id="gtag_script">
                {'window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag(\'js\', new Date()); gtag(\'config\', \'G-1HYWCTG6MM\');'}
              </Script>
              <Script type="text/javascript">
                {'(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "n0kdvjwh09");'}
              </Script>
              <Script async src="https://player.pandavideo.com.br/api.js" />
            </>
          )}
        </head>
        <body suppressHydrationWarning={true}>
          <PostHogPageView />
          {children}
        </body>
      </PHProvider>
    </html>
  )
}
