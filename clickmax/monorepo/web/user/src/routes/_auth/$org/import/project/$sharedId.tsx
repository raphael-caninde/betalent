import { createFileRoute } from '@tanstack/react-router'
import ImportSharedProject from '@/components/organisms/import-project/shared-project'

export const Route = createFileRoute('/_auth/$org/import/project/$sharedId')({
  component: RouteComponent,
})

function RouteComponent() {
  return <ImportSharedProject />
}
