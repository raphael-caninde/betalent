import type { Editor } from 'grapesjs'
import { watchFrameLoad, watchIframeDocumensState } from '@/entities/editor/lib/editor-helpers'
import { createCustomEvent } from '@/shared/lib/create-custom-event'

export function loadStyleGuide(editor: Editor, options: { link: string }) {
  const { link } = options

  watchFrameLoad(editor, (_, iframe) => {
    const styleGuide = document.createElement('link')
    styleGuide.rel = 'stylesheet'
    styleGuide.href = link

    styleGuide.onload = () => {
      window.dispatchEvent(createCustomEvent('loadplugin', { detail: 'style-guide' }))

      const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)

      if (isMobile) {
        editor.runCommand('set-device', { name: 'Mobile' })
        window.dispatchEvent(new CustomEvent('mobile-edit-warning'))
      }
    }

    watchIframeDocumensState(iframe, (doc) => {
      doc.body.append(styleGuide)
    })
  })
}
