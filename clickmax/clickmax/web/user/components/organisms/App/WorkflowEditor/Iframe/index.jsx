'use client'

import { useLocale } from 'next-intl'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function WorkflowEditorIframe () {
  const { projectSlug, automationId } = useParams()
  const router = useRouter()
  const locale = useLocale()

  useEffect(() => {
    const routeBase = `/projects/${projectSlug}/automations`

    if (typeof window === 'undefined') return

    function onMessage (event) {
      if (event.data === 'cm-workflow-builder/leave') {
        router.push(routeBase)
      }

      if (event.data === 'cm-workflow-builder/restore-start') {
        router.push(`${routeBase}/${automationId}/restore`)
      }

      if (
        typeof event.data === 'object' &&
        event.data.event === 'cm-workflow-builder/clone'
      ) {
        router.push(`${routeBase}/${event.data.automationId}/editor`)
      }
    }

    window.addEventListener('message', onMessage)

    return () => {
      window.removeEventListener('message', onMessage)
    }
  }, [])

  const host = process.env.NEXT_PUBLIC_CLICKMAX_WORKFLOW_BUILDER_URL

  return (
    <iframe
      src={`${host}/project/${projectSlug}/edit/${automationId}?locale=${locale}`}
      allow={`microphone ${host}`}
      width='100%'
      height='100%'
    />
  )
}
