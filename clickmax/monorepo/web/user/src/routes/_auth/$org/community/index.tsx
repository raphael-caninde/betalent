import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/$org/community/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Community</div>
}
