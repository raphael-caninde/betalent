import { Button } from '@clickmax/ui'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { List } from '@/components/organisms/mobile-access'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openExceededModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/settings/mobile-access/')({
  component: Create,
})

function Create() {
  const { t: translations } = useTranslation()
  const t = translations('ConnectApp', { returnObjects: true })

  const { data: profile } = useUserQuery()
  const navigate = useNavigate()

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <Icons.MobileAccess width={18} height={18} />,
      label: t.title,
      link: `/${orgSlug}/settings/mobile-access`,
    },
  ]

  const handleCreateMobile = () => {
    if (profile?.access?.features?.plan_type === 'freemium') {
      void openExceededModal()
      return
    }
    void navigate({
      to: `/${orgSlug}/settings/mobile-access/create/`,
    })
  }

  return (
    <LayoutContainer
      title={t.title}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button size="large" className="min-w-[150px]" onClick={handleCreateMobile}>
          <div className="flex items-center gap-3">
            {t.Create.title}
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <Icons.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </div>
        </Button>
      }
    >
      <List />
    </LayoutContainer>
  )
}
