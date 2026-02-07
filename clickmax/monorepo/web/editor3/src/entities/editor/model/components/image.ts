// TODO: adicionar link

import type { Component, Editor, TraitProperties } from 'grapesjs'

import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

class LazyLoading implements DomComponentConfiguration {
  config = {
    name: 'loading',
    label: 'Carregamento lento',
    type: 'select',
    options: [
      { label: 'Desativado', value: 'eager', id: 'eager' },
      { label: 'Habilitado', value: 'lazy', id: 'lazy' },
    ],
    default: 'eager',
  } satisfies TraitProperties

  handler(_component: Component, _editor: Editor) {}
}

class Link implements DomComponentConfiguration {
  config = {
    type: 'url',
    name: 'data-component-link',
    label: 'Link da imagem',
  } satisfies TraitProperties

  handler(_component: Component, _editor: Editor) {}
}

class ImageTraits {
  lazyLoading = new LazyLoading()
  link = new Link()
}

export function ImageComponent(editor: Editor): DefineComponent {
  const imageTraits = new ImageTraits()
  const styleGuideTraits = new StyleGuideTraits()
  const sectors = selectSectors('imageSizeAndPosition', 'padding', 'shadow', 'borderRadius')

  return {
    id: 'cm-image',
    definition: {
      isComponent: (el) => {
        return el.tagName === 'IMG'
      },
      model: {
        defaults: {
          name: 'Imagem',
          void: true,
          droppable: 0,
          editable: 1,
          highlightable: 0,
          resizable: { ratioDefault: 1 },
          tagName: 'img',
          stylableIds: sectors,
          traits: assembleTraitProperties([
            {
              name: 'upload',
              type: 'upload-image',
              label: 'Upload da imagem',
              labelButton: 'Adicionar imagem',
            },
            {
              name: 'src',
              label: 'URL da imagem',
            },
            {
              name: 'alt',
              label: 'Alt text',
            },
            {
              name: 'image-properties',
              label: 'Propriedades da imagem',
              type: 'group-divider',
              children: [
                imageTraits.lazyLoading.config,
                {
                  name: 'quality',
                  label: 'Qualidade',
                  type: 'slider',
                  changeProp: true,
                  step: 1,
                  min: 0,
                  max: 100,
                  unit: '%',
                  default: 100,
                },
                imageTraits.link.config,
              ],
            },
            {
              name: 'presets',
              label: 'Pré-Definições',
              type: 'group-divider',
              children: [
                styleGuideTraits.border.config,
                styleGuideTraits.corner.config,
                styleGuideTraits.shadow.config,
              ],
            },
          ]),
          ...getDefaultTraitsValue([imageTraits.lazyLoading.config, imageTraits.link.config]),
        },
        init() {
          styleGuideTraits.border.handler(this, editor)
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
          imageTraits.link.handler(this, editor)

          if (!this.getTrait('src').getValue()) {
            this.getTrait('src').setValue(
              `${import.meta.env.VITE_EDITOR3_BASE_URL}/img/image-placeholder.svg`,
            )
          }

          this.listenTo(this, 'change:attributes:src', () => {
            const src = this.getTrait('src').getValue()
            if (!src) {
              this.getTrait('alt').setValue('')
            }
          })
        },
      },
    },
  }
}
