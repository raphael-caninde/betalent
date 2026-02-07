import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { useAuthenticate } from '@/features/user/authentication/model/use-authenticate'
import { LoadingFullScreen } from '@/shared/ui/loading-full-screen'

export const Route = createFileRoute('/')({
  component: VoidPage,
  validateSearch: z.object({
    redirect: z.string().catch('/'),
  }),
})

function VoidPage() {
  useAuthenticate()
  return <LoadingFullScreen />
}
