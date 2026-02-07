import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute(
  '/_auth/$org/creator/automations/$projectSlug/$automationId/editor',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { orgSlug, projectSlug, automationId } = useRouterHook()
  const navigate = useNavigate()
  const { i18n } = useTranslation()

  useEffect(() => {
    if (window) {
      window.onmessage = (event) => {
        if (event.data === 'cm-workflow-builder/leave') {
          navigate({
            to: `/${orgSlug}/creator/automations`,
          })
        }

        if (typeof event.data === 'object' && event.data.event === 'cm-workflow-builder/clone') {
          navigate({
            to: `/${orgSlug}/creator/automations/${projectSlug}/${event.data.automationId}/editor`,
          })
        }
      }
    }
  }, [navigate, orgSlug])

  return (
    <iframe
      title="clickmax-editor"
      src={`${
        import.meta.env.VITE_FLOWS_BASE_URL
      }/project/${projectSlug}/edit/${automationId}?locale=${i18n.language}`}
      allow={`microphone ${import.meta.env.VITE_FLOWS_BASE_URL}`}
      width="100%"
      height="100%"
      style={{
        minHeight: '100vh',
      }}
    />
  )
}
