import { Button } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { TemplatesWorkflows } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openCreateAutomationModal, openExceededModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/automations/templates/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { orgSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('Automations.Header', { returnObjects: true })
  const tCreate = translations('CreateWorkflow.Body', { returnObjects: true })
  const { data: dataUser } = useUserQuery()

  const breadcrumb = [
    {
      icon: <IconsAtoms.MessageTree className="size-4" />,
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/automations`,
    },
    {
      label: t.breadcrumbCreateWorkflow,
      link: `/${orgSlug}/creator/automations/templates`,
    },
  ]

  return (
    <LayoutContainer
      title={t.automations}
      description={tCreate.description}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button
          size="large"
          className="flex min-w-[153px] gap-3"
          onClick={() => {
            if (dataUser?.access?.features?.plan_type === 'freemium') {
              void openExceededModal()
              return
            }
            void openCreateAutomationModal()
          }}
        >
          {tCreate.createAutomation}
          <IconPhosphor.ArrowRight
            width={28}
            height={28}
            className="rounded-full bg-[#1C2024] p-[3px] text-[#D4FF00]"
          />
        </Button>
      }
    >
      <TemplatesWorkflows.Body />
    </LayoutContainer>
  )
}
