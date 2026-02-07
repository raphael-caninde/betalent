import { createFileRoute } from '@tanstack/react-router'
import { Body } from '@/components/organisms/kyc'

export const Route = createFileRoute('/_auth/$org/kyc/')({
  component: KycPage,
})

function KycPage() {
  return <Body />
}
