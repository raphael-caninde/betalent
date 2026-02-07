import { Button } from '@clickmax/ui'
import { ArrowUpRight, Plus, ShoppingCartSimple } from '@phosphor-icons/react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openExceededModal, openExistingDomainModal } from '@/store/modals/open-modals'

export default function Empty() {
  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('Triggers', { returnObjects: true })

  const { orgSlug, isWhatsappTriggers } = useRouterHook()

  const { data: user } = useUserQuery()

  const routeKey = isWhatsappTriggers ? 'Whatsapp' : 'Email'

  const isUserFreemium = user?.access?.features?.plan_type === 'freemium'

  const handleConnectDomain = () => {
    if (isUserFreemium) {
      void openExceededModal()
      return
    }
    void openExistingDomainModal()
  }

  const handleBuyDomain = () => {
    if (isUserFreemium) {
      void openExceededModal()
      return
    }
    void navigate({
      to: `/${orgSlug}/creator/domains/buy`,
    })
  }

  return (
    <div
      className="flex h-[431px] w-full flex-col items-center justify-center rounded-2xl mix-blend-plus-darker"
      style={{
        background:
          'radial-gradient(67.98% 181.67% at 51.89% 204.48%, rgba(254,255,228,0.24) 0%, rgba(212,255,0,0) 100%), #EFF1F2',
      }}
    >
      <p className="-tracking-[0.12px] mb-8 text-center font-bold font-plus-jakarta-sans text-2xl text-neutral-900 leading-[120%]">
        {t.Tabs[routeKey].EmptyState.title}
      </p>

      <p className="mb-8 text-center font-normal text-[#3A3D41] text-base leading-[150%]">
        {t.Tabs[routeKey].EmptyState.description}
      </p>

      {isWhatsappTriggers ? (
        <Button className="flex max-h-10 items-center justify-center gap-4 font-medium">
          {t.Tabs.Whatsapp.EmptyState.cta}{' '}
          <div className="rounded-full border border-white/10 bg-neutral-900 p-2 shadow-box-shadow">
            <ArrowUpRight weight="bold" size={16} className="text-[#d4ff00]" />
          </div>
        </Button>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4">
          <Button
            onClick={handleConnectDomain}
            className="flex max-h-10 items-center justify-center gap-4 font-medium"
          >
            {t.Tabs.Email.EmptyState.connectDomain}{' '}
            <div className="rounded-full border border-white/10 bg-neutral-900 p-2 shadow-box-shadow">
              <Plus weight="bold" size={16} className="text-[#d4ff00]" />
            </div>
          </Button>

          <Button
            onClick={handleBuyDomain}
            variant="outlined"
            className="!border-white/70 flex max-h-10 items-center justify-center gap-4 border bg-[#FAFAFA] font-medium hover:bg-white/70"
          >
            {t.Tabs.Email.EmptyState.buyDomain}{' '}
            <div className="rounded-full border border-white/10 bg-neutral-900 p-2 shadow-box-shadow">
              <ShoppingCartSimple weight="bold" size={16} className="text-[#d4ff00]" />
            </div>
          </Button>
        </div>
      )}
    </div>
  )
}
