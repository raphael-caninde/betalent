'use client'

import { useParams } from 'next/navigation'
import { useEffect } from 'react'

export default function FunnelEditorIframe () {
  const { projectSlug, funnelPath, locale } = useParams()

  useEffect(() => {
    if (typeof window === 'undefined') return
    function onMessage (event) {
      if (event.data === 'cm-funnel-builder/leave') {
        window.location.href = `/projects/${projectSlug}/funnels`
      }
    }
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('message', onMessage)
    }
  }, [])

  return (
    <iframe
      src={`${process.env.NEXT_PUBLIC_CLICKMAX_FUNNEL_BUILDER_URL}/edit?funnelPath=${funnelPath}&projectSlug=${projectSlug}&locale=${locale}`}
      width='100%'
      height='100%'
    />
  )
}
