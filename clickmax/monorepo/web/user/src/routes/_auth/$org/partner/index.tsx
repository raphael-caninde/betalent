import { createFileRoute } from '@tanstack/react-router'
import LayoutContainer from '@/components/molecules/layout-container'
import { Body } from '@/components/organisms/partner'

export const Route = createFileRoute('/_auth/$org/partner/')({
  component: PartnerPage,
})

function PartnerPage() {
  return (
    <LayoutContainer>
      <div className="flex h-full w-full justify-center">
        <Body />
      </div>
    </LayoutContainer>
  )
}
