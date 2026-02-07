import { createFileRoute } from '@tanstack/react-router'
import Icons from '@/components/atoms/icons'
import { ForgotPassword } from '@/components/organisms/auth'
import Footer from '@/components/organisms/auth/footer'

export const Route = createFileRoute('/forgot-password')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div
      className="flex min-h-screen w-full flex-col items-center justify-center pt-[47px]"
      style={{
        background: 'linear-gradient(180deg, #F0F0F3 0%, #F7F7FB 100%)',
      }}
    >
      <div
        className="absolute top-0 left-0 h-full w-2/3 opacity-20"
        style={{
          background: 'linear-gradient(130deg, #A2C6BF -11.22%, rgba(162, 198, 191, 0.00) 45.2%)',
        }}
      />
      <div
        className="absolute top-0 right-0 h-full w-2/3 opacity-20"
        style={{
          background: 'linear-gradient(232deg, #A2C6BF -2.53%, rgba(162, 198, 191, 0.00) 42.35%)',
        }}
      />
      <div className="z-10 flex flex-col rounded-3xl border border-white border-solid bg-[#f5f7f8] p-10 backdrop-blur-base">
        <Icons.ClickmaxV2 className="self-center" />

        <ForgotPassword.Form />
      </div>
      <Footer className="relative bottom-0 md:absolute" />
    </div>
  )
}
