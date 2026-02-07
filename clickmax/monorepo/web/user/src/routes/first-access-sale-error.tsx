import { Button } from '@clickmax/ui'
import { createFileRoute, useLocation, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Footer from '@/components/organisms/auth/footer'
import { openSupportModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/first-access-sale-error')({
  component: RouteComponent,
})

function RouteComponent() {
  const location = useLocation()
  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('FirstAccessAuth', { returnObjects: true })
  const query = new URLSearchParams(location.search)

  const code = query.get('code') ?? 'UNHANDLED_ERROR'

  const descriptionMapper = {
    USER_NOT_EXIST: t.errorUserNotExist,
    TOKEN_INVALID: t.errorInvalidToken,
    UNHANDLED_ERROR: t.errorUnhandled,
  }

  const buttonMapper = {
    USER_NOT_EXIST: t.errorUserNotExistButton,
    TOKEN_INVALID: t.errorInvalidTokenButton,
    UNHANDLED_ERROR: t.errorUnhandledButton,
  }

  const buttonActionMapper = {
    USER_NOT_EXIST: () => {
      void openSupportModal()
    },
    TOKEN_INVALID: () => {
      navigate({ to: '/forgot-password' })
    },
    UNHANDLED_ERROR: () => {
      navigate({ to: '/login' })
    },
  }

  const description = descriptionMapper[code as keyof typeof descriptionMapper] ?? t.errorUnhandled
  const button = buttonMapper[code as keyof typeof buttonMapper] ?? t.errorUnhandledButton
  const buttonAction =
    buttonActionMapper[code as keyof typeof buttonActionMapper] ??
    (() => navigate({ to: '/login' }))

  return (
    <div
      className="flex h-screen w-full flex-col items-center justify-center pt-[47px]"
      style={{
        background: 'linear-gradient(180deg, #F0F0F3 0%, #F7F7FB 100%)',
      }}
    >
      <div className="flex flex-1 flex-col items-center justify-center">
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
          <div className="mt-10 flex w-full max-w-[480px] flex-wrap justify-center gap-8 rounded-[18px] border border-white border-solid bg-[#fbfafc] px-8 py-8 shadow-base">
            <Icons.Warning height={60} width={60} stroke="#f5574c" />
            <div className="flex w-full flex-col items-center gap-4">
              <p className="w-full text-center font-bold text-[#1F2123] text-xl">{t.errorTitle}</p>
              <p className="w-full text-center font-medium text-[#697077] text-sm">{description}</p>
            </div>
            <div className="flex flex-col gap-[18px]">
              <div className="flex w-full flex-wrap justify-center gap-6">
                <Button type="submit" className="min-w-full" onClick={buttonAction}>
                  {button}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer className="sm:mt-0" />
    </div>
  )
}
