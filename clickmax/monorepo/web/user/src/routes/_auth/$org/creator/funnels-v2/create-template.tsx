import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonInfo } from '@/components/atoms/coming-soon-info'
import LayoutContainer from '@/components/molecules/layout-container'

export const Route = createFileRoute('/_auth/$org/creator/funnels-v2/create-template')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <LayoutContainer title="Criar funil">
      <ComingSoonInfo />
    </LayoutContainer>
  )
}
