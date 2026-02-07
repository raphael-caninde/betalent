import { Sentry } from '@clickmax/sentry-web'
import { useEffect } from 'react'
import { useRouteError } from 'react-router-dom'
import { Button } from '@/shared/ui/button'

export function ErrorBoundary() {
  const error = useRouteError()

  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <div
      className="flex min-h-screen w-full items-center justify-center"
      style={{ background: '#00000040' }}
    >
      <div
        className="rounded-2xl bg-white p-8"
        style={{ boxShadow: '0px 25px 50px -12px #00000040' }}
      >
        <p className="text-center font-semibold text-black-base text-xl">
          Erro ao carregar a página
        </p>
        <p className="mt-8 mb-12 font-semibold text-black-base text-sm">
          Atualize a página e tente novamente.
        </p>

        <Button onClick={() => window.location.reload()}>Atualizar</Button>
      </div>
    </div>
  )
}
