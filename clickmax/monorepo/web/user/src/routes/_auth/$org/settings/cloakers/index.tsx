import { Button } from '@clickmax/ui'
import { SquaresFour } from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import LayoutContainer from '@/components/molecules/layout-container'
import Body from '@/components/organisms/cloakers/body'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openExceededModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/settings/cloakers/')({
  component: CloakersPage,
})

function CloakersPage() {
  const { t: translations } = useTranslation()
  const t = translations('CreateCloaker', { returnObjects: true })

  const { data: profile } = useUserQuery()
  const navigate = useNavigate()

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <SquaresFour />,
      label: 'Cloakers',
      link: `/${orgSlug}/settings/cloakers`,
    },
  ]

  const handleCreateCloaker = () => {
    if (profile?.access?.features?.plan_type === 'freemium') {
      void openExceededModal()
      return
    }
    void navigate({
      to: `/${orgSlug}/settings/cloakers/create/`,
    })
  }

  return (
    <LayoutContainer
      title={t.Header.title}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button size="large" className="min-w-[150px]" onClick={handleCreateCloaker}>
          {t.Header.create}
        </Button>
      }
    >
      <div className="gradient-border-left-main min-h-screen rounded-3xl bg-[#F8F9FA] p-10">
        <Body />
      </div>
    </LayoutContainer>
  )
}
