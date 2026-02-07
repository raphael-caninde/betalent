import type { Editor } from 'grapesjs'

import { watchFrameLoad, watchIframeDocumensState } from '../../lib/editor-helpers'

export function loadCustomFonts(editor: Editor) {
  watchFrameLoad(editor, (_, iframe) => {
    const googleFontsPreconnect = document.createElement('link')
    googleFontsPreconnect.rel = 'preconnect'
    googleFontsPreconnect.href = 'https://fonts.googleapis.com'

    const googleFontsPreconnectCrossorigin = document.createElement('link')
    googleFontsPreconnectCrossorigin.rel = 'preconnect'
    googleFontsPreconnectCrossorigin.href = 'https://fonts.gstatic.com'
    googleFontsPreconnectCrossorigin.crossOrigin = 'true'

    const googleFonts = document.createElement('link')
    googleFontsPreconnect.rel = 'stylesheet'
    googleFontsPreconnect.href =
      'https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,100..900;1,100..900&family=Saira:ital,wght@0,100..900;1,100..900&display=swap'

    watchIframeDocumensState(iframe, (doc) => {
      doc.head.appendChild(googleFontsPreconnect)
      doc.head.appendChild(googleFontsPreconnectCrossorigin)
      doc.head.appendChild(googleFonts)
    })

    const fontsDefault = editor.StyleManager?.getProperty('typography2', 'font-family')?.attributes
      ?.options

    fontsDefault?.push(
      {
        id: `"Archivo", sans-serif;`,
        label: 'Archivo',
      },
      {
        id: `"Saira", sans-serif`,
        label: 'Saira',
      },
    )
  })
}
