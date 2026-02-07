/* import { colors } from '@clickmax/ui-preset' */
import type { Editor } from 'grapesjs'
import { css } from '@/shared/lib/tagged-template-literals'
import { watchFrameLoad, watchIframeDocumensState } from '../../lib/editor-helpers'

export function loadCustomCanvasCss(editor: Editor) {
  watchFrameLoad(editor, (_, iframe) => {
    const style = document.createElement('style')
    const cssRaw = css`
			body::-webkit-scrollbar-track {
				background:' red'
			}

			body::-webkit-scrollbar-thumb {
				background-color:'red'
			}

			body::-webkit-scrollbar {
				width: 7px;
			}
		`
    style.innerHTML = cssRaw

    const modernNormalize = document.createElement('link')
    modernNormalize.rel = 'stylesheet'
    modernNormalize.href = '/styles/modern-normalize.css'

    const fontawesome = document.createElement('script')
    fontawesome.src = 'https://cdn.clickmax.io/fontawesome/fontawesome-free-6.6.0-web/js/all.min.js'
    fontawesome.setAttribute('data-auto-replace-svg', 'false')
    fontawesome.crossOrigin = 'anonymous'

    const fontawesomeCss = document.createElement('link')
    fontawesomeCss.rel = 'stylesheet'
    fontawesomeCss.href =
      'https://cdn.clickmax.io/fontawesome/fontawesome-free-6.6.0-web/css/all.min.css'

    const editorMainCss = document.createElement('link')
    editorMainCss.rel = 'stylesheet'
    editorMainCss.href = '/scripts-generated/main.css'

    watchIframeDocumensState(iframe, (doc) => {
      doc.head.appendChild(style)
      doc.head.appendChild(modernNormalize)
      doc.head.appendChild(fontawesome)
      doc.head.appendChild(fontawesomeCss)
      doc.head.appendChild(editorMainCss)
    })
  })
}
