import type { Editor } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { AttributeTraits } from '../traits/attribute'
import { StyleGuideTraits } from '../traits/style-guide'

class Title implements DomComponentConfiguration {
  config = {
    name: 'title',
    label: 'Alt text',
    type: 'input',
    placeholder: 'Link',
    default: '',
  }
  handler() {}
}

class LinkTraits {
  title = new Title()
}

export function LinkComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const linkTraits = new LinkTraits()
  const attributeTraits = new AttributeTraits()
  const sectors = selectSectors(
    'background',
    'padding',
    'typography',
    'textShadow',
    'shadow',
    'dimensions',
  )

  return {
    id: 'cm-link',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false
        return (
          (el.tagName === 'A' && !el.classList.contains('cm-button')) ||
          el.classList.contains('cm-link')
        )
      },
      extend: 'link',
      model: {
        defaults: {
          dropable: true,
          stylableIds: sectors,
          attributes: { 'data-style-guide-typography-content': 'small' },
          traits: assembleTraitProperties([
            attributeTraits.href.config,
            attributeTraits.target.config,
            linkTraits.title.config,
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [styleGuideTraits.typographyContent.config],
            },
          ]),
          ...getDefaultTraitsValue([
            attributeTraits.href.config,
            attributeTraits.target.config,
            linkTraits.title.config,
          ]),
        },
        getName() {
          return 'Link'
        },
        init() {
          styleGuideTraits.typographyContent.handler(this, editor)
          attributeTraits.target.handler(this)
        },
      },
    },
  }
}
