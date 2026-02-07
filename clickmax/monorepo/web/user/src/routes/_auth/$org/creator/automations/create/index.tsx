import { Button } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Automations } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { openCreateAutomationModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/automations/create/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { orgSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('Automations.Header', { returnObjects: true })
  const tCreate = translations('CreateWorkflow.Body', { returnObjects: true })
  const tCreators = translations('Creator', { returnObjects: true })

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: tCreators.breadcrumb,
      link: `/${orgSlug}/creator/overview`,
    },
    {
      icon: <IconPhosphor.Browsers fill="#989EA4" />,
      label: t.messageFlowBreadcrumb,
      link: `/${orgSlug}/creator/automations`,
    },
    {
      icon: <IconPhosphor.Browsers fill="#989EA4" />,
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/automation/create`,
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
          onClick={() => void openCreateAutomationModal()}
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
      <Automations.Create />
    </LayoutContainer>
  )
}
