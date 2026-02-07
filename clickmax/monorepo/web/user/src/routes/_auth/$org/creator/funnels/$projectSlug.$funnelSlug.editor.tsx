import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useShowFunnelQuery } from '@/services/funnels/use-funnel-querys'
import { openExceededModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/funnels/$projectSlug/$funnelSlug/editor')(
  {
    component: RouteComponent,
  },
)

function RouteComponent() {
  const { orgSlug, projectSlug, funnelSlug } = useRouterHook()
  const navigate = useNavigate()
  const { data: funnel, isPending } = useShowFunnelQuery({
    projectSlug,
    funnelSlug,
  })
  const { i18n } = useTranslation()

  useEffect(() => {
    if (!funnel?.id) return
  }, [funnel])

  useEffect(() => {
    if (window) {
      window.onmessage = (event) => {
        if (event.data === 'cm-funnel-builder/leave') {
          void navigate({
            to: `/${orgSlug}/creator/funnels`,
          })
        }

        if (event.data === 'cm-funnel-builder/modal-pages') {
          void openExceededModal({ type: 'pages' })
        }

        if (event.data === 'cm-funnel-builder/modal-products') {
          void openExceededModal({ type: 'products' })
        }
      }
    }
  }, [navigate, orgSlug])

  if (isPending) {
    return <></>
  }

  return (
    <iframe
      title="clickmax-funnel-editor"
      src={`${
        import.meta.env.VITE_FUNNELS_BASE_URL
      }/edit?funnelPath=${funnelSlug}&projectSlug=${projectSlug}&lang=${i18n.language}&newPlatform=true`}
      width="100%"
      height="100%"
      style={{
        minHeight: '100vh',
      }}
    />
  )
}
