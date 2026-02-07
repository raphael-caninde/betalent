import gjsCustomRte from '@clickmax/gjs-custom-rte'
import type { EditorProps } from '@grapesjs/react'
import grapesjs, { usePlugin as handlePlugin } from 'grapesjs'
import gjsPostcssParser from 'grapesjs-parser-postcss'
import gjsForms from 'grapesjs-plugin-forms'
import { baseBlocks } from './base-blocks'
import { baseComponents } from './base-components'
import { loadCustomCanvasCss } from './plugins/load-custom-canvas-css'
import { loadCustomFonts } from './plugins/load-custom-fonts'
import { loadCustomScripts } from './plugins/load-custom-scripts'
import { setupStorageManager } from './plugins/setup-storage-manager'
import { Sectors } from './sectors'

declare global {
  interface Window {
    grapesjs: typeof grapesjs
  }
}

const isInfiniteCanvas = localStorage.getItem('clickmax-editor-canvas-type') === 'infinite'

export const baseEditorConfig: EditorProps = {
  grapesjs: grapesjs,
  grapesjsCss: 'https://cdnjs.cloudflare.com/ajax/libs/grapesjs/0.21.8/css/grapes.min.css',
  options: {
    height: '100vh',
    showOffsets: true,
    showOffsetsSelected: true,
    storageManager: {
      type: 'remote',
      autosave: true,
    },
    undoManager: {
      trackSelection: false,
    },
    styleManager: {
      sectors: [
        Sectors.padding,
        Sectors.margin,
        Sectors.border,
        Sectors.borderRadius,
        Sectors.typography,
        Sectors.textShadow,
        Sectors.background,
        Sectors.shadow,
        Sectors.dimensions,
        Sectors.imageSizeAndPosition,
        Sectors.alignmentRow,
        Sectors.alignmentColumn,
      ],
    },
    selectorManager: {
      componentFirst: true,
    },
    canvas: {
      infiniteCanvas: isInfiniteCanvas,
      customSpots: {
        hover: true,
        select: true,
        spacing: true,
      },
      notTextable: ['input[type=checkbox]', 'input[type=radio]'],
    },
    parser: {
      optionsHtml: {
        allowUnsafeAttr: true,
        allowScripts: true,
      },
    },
  },
}

export const baseEditorPlugins: EditorProps['plugins'] = [
  handlePlugin(setupStorageManager),
  handlePlugin(gjsForms, { blocks: [] }),
  handlePlugin(gjsPostcssParser),
  handlePlugin(loadCustomScripts),
  handlePlugin(loadCustomCanvasCss),
  handlePlugin(baseComponents),
  handlePlugin(baseBlocks),
  handlePlugin(gjsCustomRte),
  handlePlugin(loadCustomFonts),
]
