'use client'

import { captureException } from '@sentry/nextjs'
import { Inter } from 'next/font/google'
import { useEffect } from 'react'
import { cn } from '@/shared/lib/classnames'
import { Footer } from '@/widgets/footer'

const inter = Inter({
  weight: ['400', '600'],
  style: ['normal'],
  subsets: ['latin'],
})

export const metadata = {
  title: 'Página de checkout não encontrada',
}

export default function ({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    captureException(error)
  }, [error])

  return (
    <div
      className={cn(
        'flex min-h-screen flex-col items-center justify-center bg-background px-4 font-inter shadow-background',
        inter.className,
      )}
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-10">
        <img
          src="/images/not-found.webp"
          alt="Checkout não encontrado"
          className="w-full max-w-[280px]"
        />

        <div className="flex flex-col items-center gap-4">
          <h1 className="text-center font-semibold text-2xl text-[#09090B] leading-tight">
            Encontramos um erro ao abrir a página de checkout
          </h1>

          <p className="w-full max-w-[70ch] text-center font-normal text-[#18181B]/80 text-sm leading-tight md:text-base">
            Ocorreu um erro inesperado ao tentar abrir a página de checkout. Por favor, tente
            novamente mais tarde ou entre em contato com o suporte se o problema persistir.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  )
}
