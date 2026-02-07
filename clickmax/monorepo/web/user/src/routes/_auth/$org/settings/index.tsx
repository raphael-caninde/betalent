import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/$org/settings/')({
  component: Settings,
})

function Settings() {
  return <div>Settings</div>
}
