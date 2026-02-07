'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { PagesApi } from '@/api'

export default function EditorPage () {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(null)
  const [pageId, setPageId] = useState(null)
  const { projectSlug, pageSlug } = useParams()

  useEffect(() => {
    (async () => {
      const page = await PagesApi.show({ pageSlug, projectSlug })

      if (page.editorVersion === 'broken') {
        router.push(`/projects/${projectSlug}/pages`)

        return
      }

      setVersion(page.editorVersion)
      setPageId(page.id)
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    if (window) {
      window.onmessage = function (event) {
        if (event.data === 'cm-editor/leave') {
          router.push(`/projects/${projectSlug}/pages`)
        }
        if (event.data === 'cm-editor/reload') {
          window.location.reload()
        }
        if (
          typeof event.data === 'object' &&
          event.data.event === 'cm-editor/change-page'
        ) {
          router.push(
            `/projects/${projectSlug}/pages/${event.data.pageSlug}/editor`
          )
        }
      }
    }
  }, [projectSlug])

  if (loading) {
    return <></>
  }

  if (version === 'v1') {
    return (
      <iframe
        src={`${process.env.NEXT_PUBLIC_CLICKMAX_EDITOR_URL}/edit?pageSlug=${pageSlug}&projectSlug=${projectSlug}`}
        width='100%'
        height='100%'
      ></iframe>
    )
  }

  return (
    <iframe
      src={`${process.env.NEXT_PUBLIC_CLICKMAX_EDITOR_V2_URL}/editor?pageId=${pageId}&pageSlug=${pageSlug}&projectSlug=${projectSlug}`}
      width='100%'
      height='100%'
    ></iframe>
  )
}
