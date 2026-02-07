import { createFileRoute } from '@tanstack/react-router'
import { Messages } from '@/components/organisms'

export const Route = createFileRoute('/_auth/$org/creator/messages/_messages-layout/whatsapp/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Messages.Body />
}
