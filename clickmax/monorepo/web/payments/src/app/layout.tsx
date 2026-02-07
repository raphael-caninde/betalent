import '@/shared/global.css'
import * as Sentry from '@sentry/nextjs'
import type { Metadata } from 'next'
import { Manrope } from 'next/font/google'
import 'tailwindcss/tailwind.css'

const manrope = Manrope({
  weight: ['200', '300', '400', '500', '600', '700', '800'],
  style: ['normal'],
  subsets: ['latin'],
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={manrope.className}>
      <body>{children}</body>
    </html>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Checkout',
    other: {
      ...Sentry.getTraceData(),
    },
  }
}
