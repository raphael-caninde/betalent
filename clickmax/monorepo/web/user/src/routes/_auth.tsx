import { createFileRoute, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { AlertCard } from '@/components/organisms/account/alert-card'
import { AccountSideBar } from '@/components/organisms/account/sidebar'
import Footer from '@/components/organisms/auth/footer'
import { Header } from '@/components/organisms/auth/header'
import { SideBarDesktop, SideBarMobile } from '@/components/organisms/auth/side-bar'
import { EmailsForFeatureFlags } from '@/constants/emails-for-feature-flags'
import { kycCurrentVersion } from '@/constants/kyc-data'
import { useCancelBannerStatus } from '@/hook/use-cancel-banner-status'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'

export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ context, location }) => {
    if (!context.user) {
      throw redirect({
        to: '/',
        search: {
          redirect: location.href,
        },
      })
    }
  },
  component: LayoutDefault,
})

function LayoutDefault() {
  const { data: user } = useUserQuery()
  const navigate = useNavigate()
  const {
    orgSlug,
    isKyc,
    isPageEditor,
    isFunnelEditor,
    isAutomationEditor,
    isImportAutomationEditor,
    isPans,
    isPlanCancellation,
    isProjectViewerImport,
  } = useRouterHook()

  const { status } = useCancelBannerStatus(
    user?.access?.expireAt,
    user?.access?.expired,
    user?.access?.isPlanExpired,
  )

  useEffect(() => {
    /* chatbase script */
    const scriptConfig = document.createElement('script')
    scriptConfig.id = 'chatbot-config'
    scriptConfig.innerHTML = `
      window.embeddedChatbotConfig = {
        chatbotId: "${import.meta.env.VITE_CHATBASE_CHATBOT_ID}",
        domain: "www.chatbase.co"
      };
    `

    document.head.appendChild(scriptConfig)

    const scriptChatbot = document.createElement('script')
    scriptChatbot.src = 'https://www.chatbase.co/embed.min.js'
    scriptChatbot.setAttribute('chatbotId', import.meta.env.VITE_CHATBASE_CHATBOT_ID)
    scriptChatbot.setAttribute('domain', 'www.chatbase.co')
    scriptChatbot.async = true
    document.head.appendChild(scriptChatbot)

    return () => {
      document.head.removeChild(scriptConfig)
      document.head.removeChild(scriptChatbot)
    }
  }, [])

  useEffect(() => {
    if (
      user?.profile.id &&
      (!user?.profile.kyc?.version || user?.profile.kyc?.version !== kycCurrentVersion)
    ) {
      void navigate({ to: `/${orgSlug}/kyc` })
      return
    }
  }, [user])

  const defaultEmailValidation = EmailsForFeatureFlags.test(user?.profile.email ?? '')

  useEffect(() => {
    if (status === 'expired' && defaultEmailValidation) {
      void navigate({ to: `/${orgSlug}/account` })
      return
    }
  }, [isPans])

  if (status === 'expired' && defaultEmailValidation) {
    return (
      <div className="m-0 flex min-h-screen sm:px-4 md:mr-6 md:px-0">
        <div id="dropdown-portal" />
        <AccountSideBar />
        <div className="flex w-full flex-col justify-between overflow-x-hidden">
          <div>
            {user?.profile.status !== 'canceled' && <AlertCard />}
            <Outlet />
          </div>
          <Footer />
        </div>
      </div>
    )
  }

  if (isKyc) {
    return (
      <div className="flex">
        <Outlet />
      </div>
    )
  }

  if (isPlanCancellation) {
    return (
      <div className="m-0 flex min-h-screen sm:px-4 md:mr-6 md:px-0">
        <div id="dropdown-portal" />
        <SideBarDesktop />
        <div className="flex w-full flex-col overflow-x-hidden">
          <SideBarMobile />
          <Outlet />
        </div>
      </div>
    )
  }

  if (
    isPageEditor ||
    isFunnelEditor ||
    isAutomationEditor ||
    isImportAutomationEditor ||
    isProjectViewerImport
  ) {
    return <Outlet />
  }

  return (
    <div className="m-0 flex min-h-screen sm:px-4 md:mr-6 md:px-0">
      <div id="dropdown-portal" />
      <SideBarDesktop />
      <div className="flex w-full flex-col overflow-x-hidden">
        <Header />
        <SideBarMobile />
        <Outlet />
        <Footer />
      </div>
    </div>
  )
}
