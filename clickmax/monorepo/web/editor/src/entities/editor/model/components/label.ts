import type { Editor } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties } from '../../lib/traits-helpers'
import type { DefineComponent } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

export function LabelComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const sectors = selectSectors(
    'typography',
    'margin',
    'padding',
    'background',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-label',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.tagName === 'LABEL' || el.classList.contains('cm-label')
      },
      extend: 'label',
      model: {
        defaults: {
          stylableIds: sectors,
          attributes: {
            'data-style-guide-typography-content': 'small',
          },
          traits: assembleTraitProperties([
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [styleGuideTraits.typographyContent.config],
            },
          ]),
        },
        getName() {
          return 'Label'
        },
        init() {
          styleGuideTraits.typographyContent.handler(this, editor)
        },
      },
    },
  }
}
