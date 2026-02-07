import type { Editor } from 'grapesjs'
import { watchFrameLoad, watchIframeDocumensState } from '../../lib/editor-helpers'

export function loadCustomScripts(editor: Editor) {
  watchFrameLoad(editor, (_, iframe) => {
    const editorMainJs = document.createElement('script')
    editorMainJs.type = 'text/javascript'
    editorMainJs.src = '/scripts-generated/main.js'

    watchIframeDocumensState(iframe, (doc) => {
      doc.body.append(editorMainJs)
    })
  })
}
