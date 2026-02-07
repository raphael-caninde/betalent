import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent } from '../contracts'
import { selectSectors } from '../sectors'

export function AccordionComponent(): DefineComponent {
  const sectors = selectSectors(
    'alignmentRow',
    'dimensions',
    'margin',
    'padding',
    'background',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-accordion',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-accordion')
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
          attributes: {
            open: false,
          },
          traits: assembleTraitProperties([]),
          ...getDefaultTraitsValue([]),
        },
        getName() {
          return 'Accordeon'
        },
      },
    },
  }
}

function listenerAccordion() {
  setTimeout(() => window.dispatchEvent(new CustomEvent('create-accordion')), 1000)
}

export function AccordionHeaderComponent(): DefineComponent {
  const sectors = selectSectors(
    'alignmentRow',
    'dimensions',
    'margin',
    'padding',
    'background',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-accordion-header',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-accordion-header')
      },
      model: {
        defaults: {
          removable: false,
          stylableIds: sectors,
          resizable: {
            cl: false,
            cr: false,
            tl: false,
            bl: false,
            bc: false,
            br: false,
            tc: false,
            tr: false,
          },
          appendable: false,
          traits: assembleTraitProperties([]),
          ...getDefaultTraitsValue([]),
        },
        getName() {
          return 'Título do Accordeon'
        },
      },
      view: {
        onRender() {
          listenerAccordion()
        },
      },
    },
  }
}

export function AccordionContentComponent(): DefineComponent {
  const sectors = selectSectors(
    'alignmentRow',
    'dimensions',
    'margin',
    'padding',
    'background',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-accordion-content',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-accordion-content')
      },
      model: {
        defaults: {
          stylableIds: sectors,
          removable: false,
          resizable: {
            cl: false,
            cr: false,
            tl: false,
            bl: false,
            bc: false,
            br: false,
            tc: false,
            tr: false,
          },
          attributes: {
            open: false,
          },
          traits: assembleTraitProperties([]),
          ...getDefaultTraitsValue([]),
        },
        getName() {
          return 'Conteúdo do Accordeon'
        },
      },
    },
  }
}
