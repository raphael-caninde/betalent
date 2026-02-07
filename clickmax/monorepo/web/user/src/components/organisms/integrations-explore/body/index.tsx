import { Button } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import ElevioModal from '@/components/molecules/elevio-modal'
import { integrationsData } from '@/constants/integrations-data'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openExceededModal } from '@/store/modals/open-modals'
import { findCheckoutLogo } from '@/utils/find-checkout-logo'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('CreateIntegration', { returnObjects: true })

  const navigate = useNavigate()

  const { data: profile } = useUserQuery()

  const { orgSlug } = useRouterHook()

  interface Platform {
    order: number
    type: string
    name: string
    event?: string
  }

  const handleCreateIntegration = (platform: Platform) => {
    if (profile?.access?.features?.plan_type === 'freemium') {
      void openExceededModal()
      return
    }
    void navigate({
      to: `/${orgSlug}/integrations/explore/create?type=${platform.type}${
        platform.type === 'clickmax' ? `&event=${platform.event}` : ''
      }`,
    })
  }

  return (
    <div className="flex w-full flex-col gap-12">
      <div className="flex w-full flex-col gap-8">
        <p className="font-semibold text-2xl text-black-base">{t.in}</p>
        <div
          className="flex w-full flex-wrap gap-6 rounded-[14px] border-[1.5px] border-[var(--Colors-Slate-3,#F0F0F3)] p-8 shadow-[rgba(255,255,255,0.8)_0px_3px_0px_0px]"
          style={{
            background: `
            radial-gradient(64.36% 133.08% at 108.87% 119.41%, rgba(254, 255, 228, 0.16) 0%, rgba(212, 255, 0, 0) 100%), 
            radial-gradient(101.57% 103.02% at 89.39% 96.47%, rgba(254, 255, 228, 0.2) 0%, rgba(212, 255, 0, 0) 100%), 
            rgba(239, 241, 242, 0.6)
          `,
            backgroundBlendMode: 'plus-darker, plus-darker, normal',
          }}
        >
          {integrationsData.In.sort((a, b) => a.order - b.order).map((platform) => {
            if (platform.type === 'startbet') {
              return null
            }

            const orderKey = platform.order.toString() as keyof typeof t.SelectIntegration.In.Order

            return (
              <div
                key={platform.order}
                className="flex w-full max-w-[408px] flex-col justify-between rounded-2xl bg-white p-6 shadow-box-shadow"
              >
                <div>
                  <div className="flex items-center gap-4">
                    {findCheckoutLogo(platform.type)}
                    <p className="font-semibold text-base text-black-base capitalize">
                      {platform.name}
                    </p>
                  </div>
                  <div className="flex flex-col gap-4 pt-[42px] pb-9">
                    <p className="font-semibold text-black-base text-lg">
                      {t.SelectIntegration.In.Order[orderKey]?.title}
                    </p>
                    <p className="font-medium text-gray-700 text-sm">
                      {t.SelectIntegration.In.Order[orderKey]?.description}
                    </p>
                  </div>
                </div>

                <Button
                  variant="outlined"
                  onClick={() => handleCreateIntegration(platform)}
                  className="min-w-[216px]"
                >
                  {t.create}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
      <div className="flex w-full flex-col gap-8">
        <p className="font-semibold text-2xl text-black-base">{t.out}</p>
        <div
          className="flex w-full flex-wrap gap-6 rounded-[14px] border-[1.5px] border-[var(--Colors-Slate-3,#F0F0F3)] p-8 shadow-[rgba(255,255,255,0.8)_0px_3px_0px_0px]"
          style={{
            background: `
            radial-gradient(64.36% 133.08% at 108.87% 119.41%, rgba(254, 255, 228, 0.16) 0%, rgba(212, 255, 0, 0) 100%), 
            radial-gradient(101.57% 103.02% at 89.39% 96.47%, rgba(254, 255, 228, 0.2) 0%, rgba(212, 255, 0, 0) 100%), 
            rgba(239, 241, 242, 0.6)
          `,
            backgroundBlendMode: 'plus-darker, plus-darker, normal',
          }}
        >
          {integrationsData.Out.sort((a, b) => a.order - b.order).map((platform) => {
            const orderKeyOut =
              platform.order.toString() as keyof typeof t.SelectIntegration.Out.Order

            return (
              <div
                key={platform.order}
                className="flex w-full max-w-[408px] flex-col justify-between rounded-2xl bg-white p-6 shadow-box-shadow"
              >
                <div>
                  <div className="flex items-center gap-4">
                    {findCheckoutLogo(platform.type)}
                    <p className="font-semibold text-base text-black-base capitalize">
                      {platform.name}
                    </p>
                  </div>
                  <div className="flex flex-col gap-4 pt-[42px] pb-9">
                    <p className="font-semibold text-black-base text-lg">
                      {t.SelectIntegration.Out.Order[orderKeyOut]?.title}
                    </p>
                    <p className="font-medium text-gray-700 text-sm">
                      {t.SelectIntegration.Out.Order[orderKeyOut]?.description}
                    </p>
                  </div>
                </div>

                <Button
                  variant="outlined"
                  onClick={() => handleCreateIntegration(platform)}
                  className="min-w-[216px]"
                >
                  {t.createWebhook}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
      <ElevioModal category="Integrações" />
    </div>
  )
}
