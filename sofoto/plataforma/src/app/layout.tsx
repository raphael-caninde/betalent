import { Inter, Roboto } from 'next/font/google'

import { AuthProvider } from '@/components/atoms'
import StyledComponentsRegistry from '../lib/registry'
import { Toaster } from 'react-hot-toast'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

import '@/styles/globals.css'
import Script from 'next/script'
import dynamic from 'next/dynamic'

dayjs.locale('pt-br')

const RedirectToDefaultBrowser = dynamic(() => import('@/components/RedirectToDefaultBrowser'), {ssr: false})

const inter = Inter({
	subsets: ['latin'],
	variable: '--font-inter',
	display: 'swap',
})

const roboto = Roboto({
	subsets: ['latin'],
	weight: ['500', '700'],
	variable: '--font-roboto',
	display: 'swap',
})

export const metadata = {
	title: 'Só Foto',
	description: 'Plataforma de compra e venda de fotos.',
}

export default function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<html lang='pt-BR' className={`${inter.variable} ${roboto.variable}`}>
			<head>
				<Script id='facebook-pixel-tag' strategy='afterInteractive'>
					{`!function(f,b,e,v,n,t,s)
						{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
						n.callMethod.apply(n,arguments):n.queue.push(arguments)};
						if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
						n.queue=[];t=b.createElement(e);t.async=!0;
						t.src=v;s=b.getElementsByTagName(e)[0];
						s.parentNode.insertBefore(t,s)}(window, document,'script',
						'https://connect.facebook.net/en_US/fbevents.js');
						fbq('init', '221564801009109');
						fbq('track', 'PageView');
					`}
				</Script>

				<Script>
					{`(function(h,o,t,j,a,r){
              h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
              h._hjSettings={hjid:4931970,hjsv:6};
              a=o.getElementsByTagName('head')[0];
              r=o.createElement('script');r.async=1;
              r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
              a.appendChild(r);
          })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');`}
				</Script>
				<Script>
				{`(function(h,o,t,j,a,r){
					h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
					h._hjSettings={hjid:4933527,hjsv:6};
					a=o.getElementsByTagName('head')[0];
					r=o.createElement('script');r.async=1;
					r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
					a.appendChild(r);
				})(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');`}
				</Script>

        <Script>
          {`(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "sesigzyaei");
          `}
        </Script>

				<noscript
					dangerouslySetInnerHTML={{
						__html: `<img height="1" width="1" style="display:none"
          src="https://www.facebook.com/tr?id=221564801009109&ev=PageView&noscript=1"`,
					}}
				/>
			</head>

			<StyledComponentsRegistry>
				<body>
					<AuthProvider>
						{children}
            <RedirectToDefaultBrowser/>
						<Toaster />
					</AuthProvider>
				</body>
			</StyledComponentsRegistry>
		</html>
	)
}
