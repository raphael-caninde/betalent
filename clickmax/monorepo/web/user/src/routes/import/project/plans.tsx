import { createFileRoute } from '@tanstack/react-router'
import Plans from '@/components/organisms/import-project/plans'

export const Route = createFileRoute('/import/project/plans')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Plans />
}
