import type { GetSharedFlow2xx } from '@clickmax/flows-sdk'
import { BadgeIcon } from '@clickmax/ui'
import { createFileRoute, useNavigate, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import ImportTemplateView from '@/components/organisms/import-automation/template'
import { Loading } from '@/components/organisms/templates-workfows/body/loading'
import useRouterHook from '@/hook/use-router'
import { useGetSharedFlowQuery } from '@/services/flows/use-flow-query'
import { shareWorkflowActions } from '@/store/ducks/share-flow'

export const Route = createFileRoute('/_auth/$org/creator/automations/templates/import/$token')({
  component: RouteComponent,
})

function RouteComponent() {
  const navigation = useNavigate()
  const { orgSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('Automations.Header', { returnObjects: true })
  const tCreate = translations('CreateWorkflow.Body', { returnObjects: true })

  const params = useParams({ strict: false })
  const token = params?.token

  const { data, isError, error, isLoading } = useGetSharedFlowQuery({ shareId: token })

  useEffect(() => {
    if (isError) {
      shareWorkflowActions.setError(error?.message)
      void navigation({ to: `/${orgSlug}/creator/automations` })
    }
  }, [isError, navigation, error])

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
    {
      label: data?.name || 'N/A',
      link: `/${orgSlug}/creator/automations/templates`,
    },
  ]

  if (isLoading) {
    return <Loading />
  }

  return (
    <LayoutContainer
      title={
        <div className="flex items-center gap-2">
          <span className="font-bold font-plus-jakarta-sans text-[#1C2024] text-xl md:text-3xl">
            {(data! as GetSharedFlow2xx).name || 'N/A'}
          </span>
          <BadgeIcon colorScheme="dark">
            <img src="/images/pro.png" alt="Ícone Pro" className="h-4 w-4" />
          </BadgeIcon>
        </div>
      }
      description={tCreate.description}
      breadcrumb={breadcrumb}
    >
      <ImportTemplateView data={data} token={token} />
    </LayoutContainer>
  )
}
