import { createFileRoute } from '@tanstack/react-router'
import { useAuthenticate } from '@/hook/use-authenticate'

export const Route = createFileRoute('/')({
  component: VoidPage,
})

function VoidPage() {
  useAuthenticate()

  return (
    <div
      className="flex h-screen w-full flex-col items-center justify-center"
      style={{
        background: 'linear-gradient(180deg, #F0F0F3 0%, #F7F7FB 100%)',
      }}
    />
  )
}
