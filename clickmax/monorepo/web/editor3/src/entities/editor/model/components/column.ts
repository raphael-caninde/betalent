import type { Editor } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

export function ColumnComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const sectors = selectSectors(
    'alignmentColumn',
    'dimensions',
    'margin',
    'padding',
    'background',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-column',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-column')
      },
      model: {
        defaults: {
          stylableIds: sectors,
          attributes: { class: 'cm-column' },
          resizable: {
            cl: true,
            cr: true,
            tl: false,
            bl: false,
            bc: false,
            br: false,
            tc: false,
            tr: false,
            maxDim: 200,
            unitWidth: '%',
            step: 10,
            keyWidth: 'width',
            currentUnit: false,
          },
          traits: assembleTraitProperties([
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [
                styleGuideTraits.corner.config,
                styleGuideTraits.border.config,
                styleGuideTraits.shadow.config,
              ],
            },
          ]),
          ...getDefaultTraitsValue([]),
        },
        getName() {
          return 'Coluna'
        },
        init() {
          this.innerHTML = '<div class="cm-column"></div>'
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.border.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
        },
      },
      view: {
        updateContent() {
          const content = this.model.get('content')
          this.$('.cm-column').html(content || '')
        },
      },
    },
  }
}
