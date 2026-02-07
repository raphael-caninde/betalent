import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleTraits } from '../traits/style'

export function VideoPopupImageComponent() {}

class VideoUrl implements DomComponentConfiguration {
  config = {
    name: 'data-video-url',
    type: 'url',
    label: 'URL do Video',
    default: '',
  } satisfies TraitProperties

  handler(component: Component) {
    component.on(`change:attributes:${this.config.name}`, (_, value) => {
      component.find('iframe')[0]?.addAttributes({ src: value })
    })
  }
}

class ImageSrc {
  config = {
    name: 'src',
    type: 'url',
    label: 'URL da imagem',
    default: `${import.meta.env.VITE_EDITOR3_BASE_URL}/img/image-placeholder.svg`,
  } satisfies TraitProperties

  handler(component: Component) {
    component.on(`change:attributes:${this.config.name}`, (_, value) => {
      component.find('img')[0]?.addAttributes({ src: value })
    })
  }
}

class ImageAlt {
  config = {
    name: 'alt',
    label: 'Alt text',
    default: '',
  } satisfies TraitProperties

  handler(component: Component) {
    component.on(`change:attributes:${this.config.name}`, (_, value) => {
      component.find('img')[0]?.addAttributes({ alt: value })
    })
  }
}
class VideoPopupTraits {
  videoUrl = new VideoUrl()
  imageSrc = new ImageSrc()
  imageAlt = new ImageAlt()
}

export function VideoPopupComponent(editor: Editor): DefineComponent {
  const selectors = selectSectors('dimensions')
  const styleTraits = new StyleTraits()
  const videoPopupTraits = new VideoPopupTraits()

  const traits = assembleTraitProperties([
    {
      name: 'video-settings',
      label: 'Configurações de vídeo',
      type: 'group-divider',
      children: [videoPopupTraits.videoUrl.config],
    },
    {
      name: 'image-settings',
      label: 'Configurações da imagem de popup',
      type: 'group-divider',
      children: [
        {
          name: 'upload',
          type: 'upload-image',
          label: 'Upload da imagem',
          labelButton: 'Adicionar imagem',
        },
        videoPopupTraits.imageSrc.config,
        videoPopupTraits.imageAlt.config,
        styleTraits.fit.config,
      ],
    },
  ])

  return {
    id: 'cm-video-popup',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return

        return el.classList.contains('cm-video-popup')
      },
      model: {
        defaults: {
          stylableIds: selectors,
          traits,
          ...getDefaultTraitsValue(traits),
        },
        getName() {
          return 'Video Popup'
        },
        init() {
          const image = this.findType('cm-image')[0]

          videoPopupTraits.imageSrc.handler(this)
          videoPopupTraits.imageAlt.handler(this)
          videoPopupTraits.videoUrl.handler(this)
          styleTraits.fit.handler(this, editor, {
            target: image,
          })
        },
      },
      view: {
        onRender() {
          const model = this.model
          const image = model.findType('cm-image')[0]

          image?.set({
            layerable: false,
            selectable: false,
            droppable: false,
            removable: false,
            hoverable: false,
            highlightable: false,
            resizable: false,
            delegate: {
              move() {
                return model
              },
            },
          })
        },
      },
    },
  }
}
