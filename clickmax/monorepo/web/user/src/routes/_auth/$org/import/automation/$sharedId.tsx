import { createFileRoute } from '@tanstack/react-router'
import ImportSharedAutomation from '@/components/organisms/import-automation/shared-automation'

export const Route = createFileRoute('/_auth/$org/import/automation/$sharedId')({
  component: RouteComponent,
})

function RouteComponent() {
  return <ImportSharedAutomation />
}
