import type { Editor } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

interface HTMLElementCheck extends HTMLElement {
  type?: string
}

export function CheckboxComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const sectors = selectSectors('shadow')

  return {
    id: 'cm-checkbox',
    definition: {
      isComponent(el: HTMLElementCheck) {
        if (!isValidElementNode(el)) return false

        return el?.type === 'checkbox' || el.classList.contains('cm-checkbox')
      },
      model: {
        defaults: {
          stylableIds: sectors,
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
          return 'Checkbox'
        },
        init() {
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.border.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
        },
      },
      view: {
        updateContent() {
          const content = this.model.get('content')
          this.$('.cm-checkbox').html(content || '')
        },
      },
    },
  }
}
