import { createFileRoute } from '@tanstack/react-router'
import Icons from '@/components/atoms/icons'
import { NewPassword } from '@/components/organisms/auth'
import Footer from '@/components/organisms/auth/footer'

export const Route = createFileRoute('/new-password')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex w-full flex-col items-center justify-center py-8">
      <div className="flex flex-col rounded-3xl border border-white border-solid bg-[#f5f7f8] p-10 backdrop-blur-base">
        <Icons.ClickmaxV2 className="self-center" />

        <NewPassword.Form />
      </div>
      <Footer />
    </div>
  )
}
