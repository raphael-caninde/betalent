import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/$org/')({
  component: RouteComponent,
  beforeLoad: () => {
    throw redirect({
      to: '/',
    })
  },
})

function RouteComponent() {
  return <div>org</div>
}
