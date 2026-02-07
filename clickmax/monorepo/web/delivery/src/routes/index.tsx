import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { LoginForm } from '@/features/auth/ui/login-form'
import { ClickMaxLogo } from '@/shared/ui/icons'
import { Footer } from '@/widgets/footer/ui'

export const Route = createFileRoute('/')({
  component: VoidPage,
  validateSearch: z.object({
    redirect: z.string().catch('/'),
  }),
})

function VoidPage() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-between pt-32">
      <div className="flex min-h-[503px] w-full max-w-[608px] flex-col items-center gap-10 rounded-2xl bg-[#ffffff4f] p-10">
        <ClickMaxLogo />
        <div className="flex w-full flex-col gap-8 rounded-2xl bg-[#ffffff83] p-8">
          <div className="flex w-full flex-col items-center justify-between gap-8 text-center">
            <p className="text-center font-bold text-black-base text-xl">Acesse suas compras</p>
          </div>
          <LoginForm />
        </div>
      </div>
      <Footer />
    </div>
  )
}
