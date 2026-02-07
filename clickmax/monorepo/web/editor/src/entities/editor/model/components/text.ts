import type { Editor } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties } from '../../lib/traits-helpers'
import type { DefineComponent } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

export function HeadlineTextComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const sectors = selectSectors('typography', 'margin', 'padding', 'textShadow')

  return {
    id: 'cm-headline-text',
    definition: {
      extend: 'text',
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.tagName === 'H1' || !!el.getAttribute('data-style-guide-typography-headline')
      },
      model: {
        getName() {
          return 'Título'
        },
        defaults: {
          droppable: true,
          stylableIds: sectors,
          traits: assembleTraitProperties([
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [styleGuideTraits.typographyHeadline.config],
            },
          ]),
          attributes: {
            'data-style-guide-typography-headline': 'small',
          },
        },
        init() {
          styleGuideTraits.typographyHeadline.handler(this, editor)
        },
      },
    },
  }
}

export function SubheadlineTextComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const sectors = selectSectors('typography', 'margin', 'padding', 'textShadow')

  return {
    id: 'cm-subheadline-text',
    definition: {
      extend: 'text',
      isComponent(el) {
        if (el.nodeType !== Node.ELEMENT_NODE) return false

        return (
          ['H2', 'H3', 'H4', 'H5', '5H'].includes(el.tagName) ||
          !!el.getAttribute('data-style-guide-typography-subheadline')
        )
      },
      model: {
        getName() {
          return 'Sub-título'
        },
        defaults: {
          droppable: true,
          stylableIds: sectors,
          traits: assembleTraitProperties([
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [styleGuideTraits.typographySubheadline.config],
            },
          ]),
          attributes: {
            'data-style-guide-typography-subheadline': 'small',
          },
        },
        init() {
          styleGuideTraits.typographySubheadline.handler(this, editor)
        },
      },
    },
  }
}

export function TextComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const sectors = selectSectors('typography', 'margin', 'padding', 'textShadow')

  return {
    id: 'cm-text',
    definition: {
      isComponent(el) {
        if (el.nodeType !== Node.ELEMENT_NODE) return false

        return (
          ['P', 'SPAN'].includes(el.tagName) ||
          !!el.getAttribute('data-style-guide-typography-content')
        )
      },
      extend: 'text',
      model: {
        getName() {
          return 'Parágrafo'
        },
        defaults: {
          droppable: true,
          stylableIds: sectors,
          traits: assembleTraitProperties([
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [styleGuideTraits.typographyContent.config],
            },
          ]),
          attributes: {
            'data-style-guide-typography-content': 'small',
          },
        },
        init() {
          styleGuideTraits.typographyContent.handler(this, editor)
        },
      },
    },
  }
}
