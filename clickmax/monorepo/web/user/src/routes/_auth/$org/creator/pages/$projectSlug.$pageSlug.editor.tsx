import { createFileRoute, useNavigate, useParams } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import useRouterHook from '@/hook/use-router'
import { useShowPageQuery } from '@/services/pages/use-pages-query'

export const Route = createFileRoute('/_auth/$org/creator/pages/$projectSlug/$pageSlug/editor')({
  component: RouteComponent,
})

function RouteComponent() {
  const { orgSlug, pageSlug } = useRouterHook()

  const params = useParams({ strict: false })
  const projectSlug = params?.projectSlug

  const navigate = useNavigate()

  const { data: page, isPending } = useShowPageQuery({ projectSlug: projectSlug, pageSlug })

  const [version, setVersion] = useState<string>()
  const [pageId, setPageId] = useState<string>()

  useEffect(() => {
    if (!page) return
    if (page.editorVersion === 'broken') {
      void navigate({
        to: '/creator/pages',
      })

      return
    }

    setVersion(page.editorVersion)
    setPageId(page.id)
  }, [page])

  useEffect(() => {
    if (window) {
      window.onmessage = (event) => {
        if (event.data === 'cm-editor/leave') {
          const query = new URLSearchParams(location.search)
          const funnelSlug = query.get('funnelSlug')
          if (funnelSlug) {
            void navigate({
              to: `/${orgSlug}/creator/funnels/${projectSlug}/${funnelSlug}/editor`,
            })
            return
          }
          void navigate({
            to: `/${orgSlug}/creator/pages`,
          })
        }
        if (event.data === 'cm-editor/reload') {
          window.location.reload()
        }
        if (typeof event.data === 'object' && event.data.event === 'cm-editor/change-page') {
          void navigate({
            to: `/${orgSlug}/creator/pages/${projectSlug}/${event.data.pageSlug}/editor`,
          })
        }
      }
    }
  }, [projectSlug])

  if (isPending) {
    return <></>
  }

  if (version === 'v1') {
    return (
      <iframe
        title="clickmax-editor"
        src={`${import.meta.env.VITE_EDITOR_OLD_BASE_URL}/edit?pageSlug=${pageSlug}&projectSlug=${projectSlug}`}
        width="100%"
        height="100%"
        style={{
          minHeight: '100vh',
        }}
      />
    )
  }

  return (
    <iframe
      title="clickmax-editor"
      src={`${import.meta.env.VITE_EDITOR_BASE_URL}/editor?pageId=${pageId}&pageSlug=${pageSlug}&projectSlug=${projectSlug}`}
      width="100%"
      height="100%"
      style={{
        minHeight: '100vh',
      }}
    />
  )
}
