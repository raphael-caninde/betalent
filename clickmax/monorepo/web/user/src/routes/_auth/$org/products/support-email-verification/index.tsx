import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'

export const Route = createFileRoute('/_auth/$org/products/support-email-verification/')({
  component: RouteComponent,
})

function RouteComponent() {
  useEffect(() => {}, [])
  return (
    <div>
      <h1>Support email verification</h1>
    </div>
  )
}
