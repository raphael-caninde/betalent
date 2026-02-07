import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/settings/seller/')({
  component: Seller,
})

function Seller() {
  const navigate = useNavigate()

  useEffect(() => {
    navigate({ to: `/${orgSlug}/sales/seller` })
  }, [])

  const { orgSlug } = useRouterHook()

  return
}
