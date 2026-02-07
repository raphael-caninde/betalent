import type { Component, Editor } from 'grapesjs'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { isValidElementNode } from '../../lib/editor-helpers'
import type { DefineComponent } from '../contracts'
import { selectSectors } from '../sectors'

export function SummaryInfoComponent(editor: Editor): DefineComponent {
  const stylable = selectSectors('border', 'borderRadius', 'margin', 'shadow', 'padding')

  return {
    id: 'cm-summary-info',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-summary-info')
      },
      model: {
        defaults: {
          delegate: {
            remove: (component) => component.closestType('cm-summary'),
            copy: (component) => component.closestType('cm-summary'),
            move: (component) => component.closestType('cm-summary'),
          },
          layerable: false,
          stylableIds: stylable,
        },
        getName() {
          return 'Resumo da compra'
        },
        init() {
          editor.on('component:deselected component:selected', (component: Component) => {
            if (component.attributes.type !== 'cm-summary-info') {
              return
            }

            component.view?.el.classList.add('gjs-no-pointer')
          })
          editor.on('component:add', (component: Component) => {
            if (component.getName() === 'Resumo' || component.getName() === 'Resumo da compra') {
              const checkoutList = editor.getWrapper()?.find('.cm-checkout-info')

              const checkoutComponent = checkoutList?.[0]

              const queryParams = getCurrentQueryParams()
              const pageId = queryParams.get('pageId')!

              if (component?.attributes?.attributes?.src) {
                const hash = checkoutComponent?.attributes?.attributes?.hash as string
                const summaryHash = `summary${hash ? `/${hash}` : ''}`

                component.attributes.attributes.src = `${
                  import.meta.env.VITE_PAYMENTS_BASE_URL
                }/custom/${pageId}/${summaryHash}`
                component.tagUpdated()
              }
            }
          })
        },
        updated() {
          this.view?.el.classList.add('gjs-no-pointer')
        },
      },
    },
  }
}

export function SummaryComponent(): DefineComponent {
  return {
    id: 'cm-summary',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return

        return el.classList.contains('cm-summary')
      },
      model: {
        defaults: {
          delegate: {
            select: (component) => component.findType('cm-summary-info')[0],
          },
        },
        getName() {
          return 'Resumo'
        },
      },
    },
  }
}
