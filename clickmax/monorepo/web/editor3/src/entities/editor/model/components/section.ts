import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

class AutoHeight implements DomComponentConfiguration {
  config = {
    name: 'auto-height',
    type: 'select',
    label: 'Altura automática',
    default: 'enabled',
    changeProp: true,
    options: [
      {
        id: 'enabled',
        label: 'Habilitado',
        value: 'enabled',
      },
      { id: 'disabled', label: 'Desabilitado', value: 'disabled' },
    ],
  } satisfies TraitProperties
  handler(component: Component, _editor: Editor) {
    component.on(`change:${this.config.name}`, (_, value) => {
      const className = 'cm-section-fit-height'

      if (value === 'disabled') {
        component.addClass(className)

        return
      }

      component.removeClass(className)
    })
  }
}

class SectionTraits {
  autoHeight = new AutoHeight()
}

export function SectionComponent(editor: Editor): DefineComponent {
  const sectors = selectSectors(
    'margin',
    'padding',
    'background',
    'typography',
    'borderRadius',
    'border',
  )
  const sectionTraits = new SectionTraits()
  const styleGuideTraits = new StyleGuideTraits()

  return {
    id: 'cm-section',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-section')
      },
      model: {
        defaults: {
          stylableIds: sectors,
          attributes: { class: 'cm-section' },
          resizable: {
            cl: true,
            cr: true,
            tl: false,
            bl: false,
            bc: false,
            br: false,
            tc: false,
            tr: false,
            maxDim: 100,
            unitWidth: '%',
            step: 10,
            keyWidth: 'width',
            currentUnit: false,
          },
          traits: assembleTraitProperties([
            sectionTraits.autoHeight.config,
            {
              name: 'presets',
              label: 'Pre-definições',
              type: 'group-divider',
              children: [styleGuideTraits.backgroundColor.config],
            },
          ]),
        },
        getName() {
          return 'Seção'
        },
        init() {
          sectionTraits.autoHeight.handler(this, editor)
          styleGuideTraits.backgroundColor.handler(this)
        },
      },
    },
  }
}
