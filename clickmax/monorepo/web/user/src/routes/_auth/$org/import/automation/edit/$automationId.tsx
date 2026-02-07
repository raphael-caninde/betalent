import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { queryClient } from '@/shared/api/query-client'
import { appToast } from '@/shared/ui/toast'
import { openImportRedirectModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/import/automation/edit/$automationId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { orgSlug, projectSlug, automationId } = useRouterHook()
  const navigate = useNavigate()
  const { i18n, t: translations } = useTranslation()
  const t = translations('CreateWorkflow.Import.Toast', { returnObjects: true })

  useEffect(() => {
    if (window) {
      window.onmessage = (event) => {
        if (typeof event.data === 'object' && event.data.event === 'cm-workflow-builder/import') {
          if (event.data.projectSlug !== projectSlug) {
            openImportRedirectModal({
              projectSlug: event.data.projectSlug,
              projectId: event.data.projectId,
            })
          } else {
            navigate({
              to: `/${orgSlug}/creator/automations`,
            })
          }
        }

        if (event.data === 'cm-workflow-builder/imported') {
          appToast.success({
            title: t.Success.title,
            description: t.Success.description,
          })
          queryClient.invalidateQueries({ queryKey: ['get-list-flows'] })
          navigate({
            to: `/${orgSlug}/creator/automations`,
          })
        }

        if (typeof event.data === 'object' && event.data.event === 'cm-workflow-builder/clone') {
          navigate({
            to: `/${orgSlug}/creator/automations/${projectSlug}/${event.data.automationId}/editor`,
          })
        }

        if (typeof event.data === 'object' && event.data.event === 'cm-workflow-builder/redirect') {
          navigate({
            to: `/${orgSlug}${event.data.redirect}`,
          })
        }
      }
    }
  }, [navigate, orgSlug, projectSlug])

  return (
    <iframe
      title="Workflow Editor"
      src={`${import.meta.env.VITE_FLOWS_BASE_URL}/import/${automationId}?locale=${i18n.language}`}
      width="100%"
      height="100%"
      style={{
        minHeight: '100vh',
      }}
    />
  )
}
