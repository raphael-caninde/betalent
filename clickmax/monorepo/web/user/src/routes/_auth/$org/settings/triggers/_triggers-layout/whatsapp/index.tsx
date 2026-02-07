import { createFileRoute } from '@tanstack/react-router'
import { Triggers } from '@/components/organisms'

export const Route = createFileRoute('/_auth/$org/settings/triggers/_triggers-layout/whatsapp/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex w-full flex-col items-start justify-start gap-6">
      <Triggers.Header />
      <Triggers.Body />
    </div>
  )
}
