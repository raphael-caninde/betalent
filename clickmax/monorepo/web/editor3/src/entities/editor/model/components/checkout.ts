import type { Component, Editor } from 'grapesjs'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { isValidElementNode } from '../../lib/editor-helpers'
import type { DefineComponent } from '../contracts'
import { selectSectors } from '../sectors'

const checkoutInfoId = 'cm-checkout-info'

export function CheckoutInfoComponent(editor: Editor): DefineComponent {
  const stylable = selectSectors('border', 'borderRadius', 'margin', 'shadow', 'padding')

  return {
    id: checkoutInfoId,
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return

        return el.classList.contains(checkoutInfoId)
      },
      model: {
        defaults: {
          delegate: {
            remove: (component) => component.closestType('cm-checkout'),
            copy: (component) => component.closestType('cm-checkout'),
            move: (component) => component.closestType('cm-checkout'),
          },

          layerable: false,
          stylableIds: stylable,
        },
        getName() {
          return 'Checkout conteúdo'
        },
        init() {
          editor.on('component:deselected component:selected', (component: Component) => {
            if (component.attributes.type !== checkoutInfoId) {
              return
            }

            component.view?.el.classList.add('gjs-no-pointer')
          })
          editor.on('component:add', (component: Component) => {
            if (component.getName() === 'Checkout' || component.getName() === 'Checkout conteúdo') {
              const queryParams = getCurrentQueryParams()
              const pageId = queryParams.get('pageId')!

              if (component?.attributes?.attributes?.src) {
                const hash = (component?.attributes?.attributes?.hash as string) || undefined

                component.attributes.attributes.src = `${
                  import.meta.env.VITE_PAYMENTS_BASE_URL
                }/custom/${pageId}${hash ? `/${hash}` : ''}`
                component.tagUpdated()
              }
            }
          })
        },
        updated() {
          this.view?.el.classList.add('gjs-no-pointer')
        },
      },
      view: {
        onRender() {
          this.el.classList.add('gjs-no-pointer')
        },
      },
    },
  }
}

export function CheckoutComponent(editor: Editor): DefineComponent {
  return {
    id: 'cm-checkout',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return

        return el.classList.contains('cm-checkout')
      },
      model: {
        defaults: {
          delegate: {
            select: (component) => component.findType('cm-checkout-info')[0],
          },
        },
        getName() {
          return 'Checkout'
        },
        updated() {
          const blocker = this.find('.cm-checkout-blocker')[0]

          if (blocker) {
            blocker.set('layerable', false)
          }
        },
        init() {
          editor.on('component:remove:before', (component: Component) => {
            if (component.getId() !== this.getId()) return

            const player = this.find('.cm-checkout-info')[0]
            player?.addAttributes({ 'data-show': '' })
          })
        },
      },
      view: {
        onRender() {},
      },
    },
  }
}
