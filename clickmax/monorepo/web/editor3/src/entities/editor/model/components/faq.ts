import type { Component, Editor, TraitProperties } from 'grapesjs'
import { html } from '@/shared/lib/tagged-template-literals'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

class ItemsNumber implements DomComponentConfiguration {
  config = {
    name: 'items',
    label: 'Número de itens',
    type: 'number-select',
    max: 30,
    min: 1,
    default: 3,
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const numberComponents = component.components().length

    if (component.getAttributes().items !== numberComponents) {
      component.setAttributes({ items: numberComponents })
    }

    component.on(
      `change:attributes:${this.config.name}`,
      (componentOnChange: Component, value: number) => {
        const currentWrapperChildren = componentOnChange.components()
        const isOpen = componentOnChange.getAttributes().opening === 'open'

        let currentSize = currentWrapperChildren.length

        if (value === currentSize) {
          return
        }

        while (currentSize < Number(value)) {
          componentOnChange.append(
            html`<div class="cm-accordion">
							<div class="cm-accordion-header">
								<h2>Preencha aqui as dúvidas do público</h2>

								<i
									class="fa-solid fa-chevron-down cm-icon"
									data-icon="fa-chevron-down"
								></i>
							</div>
							<div
								class="cm-accordion-content ${isOpen ? 'cm-accordion-content-show' : ''}"
							>
								<p>Preencha aqui com a resposta sobre a dúvida do público</p>
							</div>
						</div>`,
          )
          currentSize++
        }

        while (currentSize > Number(value)) {
          currentWrapperChildren.pop()
          currentSize--
        }
      },
    )
  }
}

class Opening implements DomComponentConfiguration {
  config = {
    name: 'opening',
    label: 'Abertura da FAQ',
    type: 'select',
    options: [
      { id: 'open', label: 'Todos abertos', value: 'open' },
      { id: 'close', label: 'Todos fechados', value: 'close' },
    ],
    default: 'close',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    component.on(
      `change:attributes:${this.config.name}`,
      (componentOnChange: Component, value: string) => {
        const accordionContents = componentOnChange.find('div > .cm-accordion-content')

        accordionContents.map((content: Component) => {
          if (value === 'open') {
            content.addClass('cm-accordion-content-show')

            const header = content.parent()?.find('div > .cm-accordion-header')[0]

            if (header) {
              header.addClass('cm-accordion-header__icon-inverted')
            }
          } else {
            content.removeClass('cm-accordion-content-show')

            const header = content.parent()?.find('div > .cm-accordion-header')[0]

            if (header) {
              header.removeClass('cm-accordion-header__icon-inverted')
            }
          }
        })
      },
    )
  }
}

class FAQTraits {
  items = new ItemsNumber()
  opening = new Opening()
}

export function FAQComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const faqTraits = new FAQTraits()
  const sectors = selectSectors(
    'margin',
    'padding',
    'dimensions',
    'background',
    'border',
    'shadow',
    'borderRadius',
  )

  return {
    id: 'cm-faq',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-faq')
      },
      model: {
        defaults: {
          stylableIds: sectors,
          traits: assembleTraitProperties([
            faqTraits.items.config,
            faqTraits.opening.config,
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
          ...getDefaultTraitsValue([faqTraits.items.config, faqTraits.opening.config]),
        },
        getName() {
          return 'FAQ'
        },
        init() {
          faqTraits.items.handler(this, editor)
          faqTraits.opening.handler(this, editor)
        },
        updated(property) {
          if (['attributes', 'components'].includes(property)) {
            const currentWrapperChildren = this.components()

            if (currentWrapperChildren.length === 0) {
              this.remove()
              return
            }

            if (this.getAttributes().items !== currentWrapperChildren.length) {
              this.addAttributes({ items: currentWrapperChildren.length })
            }
          }
        },
      },
    },
  }
}
