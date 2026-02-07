import type { Component, Editor, TraitProperties } from 'grapesjs'
import { stringToUrl } from '@/shared/lib/location-helpers'
import { html } from '@/shared/lib/tagged-template-literals'
import { isValidElementNode } from '../../lib/editor-helpers'
import {
  addResponsiveStyle,
  addRuntimeTraits,
  assembleTraitProperties,
  Devices,
  getDefaultTraitsValue,
  removeResponsiveStyle,
} from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { ToggleElementTraits } from '../traits/toggle-element'

const videoPlayerId = 'cm-video-player'
enum Providers {
  youtube = 'youtube',
  panda = 'panda',
}
class Autoplay implements DomComponentConfiguration {
  config = {
    name: 'autoplay',
    label: 'Autoplay',
    changeProp: true,
    type: 'select',
    options: [
      { id: 'enabled', label: 'Habilitado', value: 'enabled' },
      { id: 'disabled', label: 'Desabilitado', value: 'disabled' },
    ],
    description: 'Ao habilitar o autoplay, o vídeo sempre começará mutado',
    default: 'disabled',
  } satisfies TraitProperties

  handler(component: Component) {
    this.handleInit(component)

    component.on('change:attributes:src', () => {
      this.handleInit(component)
    })

    component.on(`change:${this.config.name}`, (_, value) => {
      this.handleChange(component, value)
    })
  }

  private handleInit(component: Component) {
    const attributes = component.getAttributes()
    const provider = attributes['data-provider']
    const src = attributes.src

    const queryParams = new URLSearchParams(src)
    const autoplay = queryParams.get('autoplay')

    switch (provider) {
      case Providers.youtube: {
        component.set('autoplay', autoplay === '1' ? 'enabled' : 'disabled')
        break
      }
      case Providers.panda: {
        component.set('autoplay', autoplay === 'true' ? 'enabled' : 'disabled')
      }
    }
  }

  private handleChange(component: Component, newValue: string) {
    const attributes = component.getAttributes()
    const provider = attributes['data-provider']
    const sourceUrl = stringToUrl(attributes.src)
    const autoplayIsOn = newValue === 'enabled'

    if (!sourceUrl) return

    component.getTrait('overlay')?.set('disabled', !autoplayIsOn)

    if (!autoplayIsOn) {
      component.set({ overlay: 'hidden' })
    }

    switch (provider) {
      case Providers.youtube: {
        sourceUrl.searchParams.set('autoplay', autoplayIsOn ? '1' : '0')
        break
      }
      case Providers.panda: {
        sourceUrl.searchParams.set('autoplay', autoplayIsOn ? 'true' : 'false')
        break
      }
    }

    component.addAttributes({ src: sourceUrl.toString() })
  }
}

class Controls implements DomComponentConfiguration {
  config = {
    name: 'controls',
    label: 'Controles de vídeo',
    changeProp: true,
    type: 'select',
    options: [
      { id: 'enabled', label: 'Habilitado', value: 'enabled' },
      { id: 'disabled', label: 'Desabilitado', value: 'disabled' },
    ],
    default: 'enabled',
    description: 'O usuário pode pausar, reproduzir, avançar e retroceder o vídeo',
  } satisfies TraitProperties

  handler(component: Component) {
    this.handleInit(component)

    component.on('change:attributes:src', () => {
      this.handleInit(component)
    })

    component.on(`change:${this.config.name}`, (_, value) => {
      this.handleChange(component, value)
    })
  }

  private handleInit(component: Component) {
    const attributes = component.getAttributes()
    const provider = attributes['data-provider']
    const src = attributes.src

    const queryParams = new URLSearchParams(src)
    const controls = queryParams.get('controls')

    switch (provider) {
      case Providers.youtube: {
        component.set('controls', controls === '0' ? 'disabled' : 'enabled')
        break
      }
      case Providers.panda: {
        component.set('controls', controls === 'play-large' ? 'disabled' : 'enabled')
      }
    }
  }

  private handleChange(component: Component, newValue: string) {
    const attributes = component.getAttributes()
    const provider = attributes['data-provider']
    const sourceUrl = stringToUrl(attributes.src)
    const controlsIsOn = newValue === 'enabled'

    if (!sourceUrl) return

    switch (provider) {
      case Providers.youtube: {
        sourceUrl.searchParams.set('controls', controlsIsOn ? '1' : '0')
        sourceUrl.searchParams.set('showinfo', controlsIsOn ? '1' : '0')
        sourceUrl.searchParams.set('modestbranding', controlsIsOn ? '0' : '1')
        break
      }
      case Providers.panda: {
        sourceUrl.searchParams.set('controls', controlsIsOn ? '' : 'play-large')
      }
    }

    component.addAttributes({ src: sourceUrl.toString() })
  }
}

class BlockPause implements DomComponentConfiguration {
  config = {
    name: 'block-pause',
    disabled: true,
    changeProp: true,
    type: 'select',
    label: 'Pausar vídeo',
    options: [
      { id: 'allow', label: 'Sim', value: 'allow' },
      { id: 'block', label: 'Não', value: 'block' },
    ],
    description: 'Somente desktop. Será definido somente para reprodução automática no desktop',
    default: 'allow',
  } satisfies TraitProperties

  handler(component: Component) {
    this.handleInit(component)

    component.on(`change:${this.config.name}`, (_, value) => {
      this.handleChange(component, value)
    })
  }

  private handleChange(component: Component, newValue: string) {
    const blockPause = newValue === 'block'

    const video = component.closestType('cm-video')
    const blocker = video?.find('.cm-video-blocker')[0]

    if (!blockPause) {
      blocker?.removeAttributes('data-state')

      return
    }

    blocker?.addAttributes({ 'data-state': 'will-block' })
  }

  private handleInit(component: Component) {
    if (component.get('autoplay') === 'enabled') {
      component.getTrait(this.config.name).set('disabled', false)
    }
  }
}

class Overlay implements DomComponentConfiguration {
  config = {
    name: 'overlay',
    disabled: true,
    changeProp: true,
    type: 'select',
    label: 'Sobreposição',
    options: [
      { id: 'show', label: 'Sim', value: 'show' },
      { id: 'hidden', label: 'Não', value: 'hidden' },
    ],
    default: 'hidden',
  } satisfies TraitProperties

  handler(component: Component) {
    this.handleInit(component)

    component.on(`change:${this.config.name}`, (_, value) => {
      this.handleChange(component, value)
    })
  }

  private handleChange(component: Component, newValue: string) {
    const showOverlay = newValue === 'show'

    component.getTrait('overlay-text').set('disabled', !showOverlay)
    component.getTrait('block-pause').set('disabled', !showOverlay)

    const video = component.closestType('cm-video')
    const blocker = video?.find('.cm-video-blocker')[0]

    if (!showOverlay) {
      blocker?.remove()
      component.set('overlay-text', 'Clique aqui para começar o vídeo')
      component.set('block-pause', 'allow')

      return
    }

    video?.append(html`
			<div class="cm-video-blocker not-visible">
				<div class="cm-video-start-session">
					<span>Clique aqui para começar o vídeo</span>
				</div>
			</div>
		`)
  }

  private handleInit(component: Component) {
    if (component.get('autoplay') === 'enabled') {
      component.getTrait(this.config.name).set('disabled', false)
    }
  }
}

class OverlayText implements DomComponentConfiguration {
  config = {
    name: 'overlay-text',
    disabled: true,
    changeProp: true,
    label: 'Texto de sobreposição',
    description:
      'Funciona apenas com pausa habilitada. Texto a ser exibido na sobreposição de vídeo.',
    default: 'Clique aqui para começar o vídeo',
  } satisfies TraitProperties

  handler(component: Component) {
    this.handleInit(component)

    component.on(`change:${this.config.name}`, (_, newValue) => {
      this.handleChange(component, newValue)
    })
  }

  private handleInit(component: Component) {
    if (component.get('overlay') === 'show') {
      component.getTrait(this.config.name).set('disabled', false)
    }
  }

  private handleChange(component: Component, newValue: string) {
    const video = component.closestType('cm-video')
    const startSessionText = video?.find('.cm-video-start-session span')[0]

    if (startSessionText) {
      startSessionText.components(newValue)
    }
  }
}

class Source implements DomComponentConfiguration {
  config = {
    name: 'src',
    label: 'URL do Vídeo',
    type: 'url',
  } satisfies TraitProperties

  handler(component: Component) {
    this.handleProvider(component)
    this.parseSrc(component)

    component.on(`change:attributes:${this.config.name}`, () => {
      this.handleProvider(component)
      this.parseSrc(component)
    })
  }

  private handleProvider(component: Component) {
    const src = component.getTrait('src').getValue()
    const isYoutubeProvider = /youtube\.com/.test(src) || /youtu\.be/.test(src)
    const isPandaProvider = /pandavideo.com/.test(src)
    const isVunelProvider = /vunel.com/.test(src)

    let provider = 'unknown'

    if (isYoutubeProvider) {
      provider = Providers.youtube
    }

    if (isPandaProvider) {
      provider = Providers.panda
    }

    if (isVunelProvider) {
      provider = Providers.panda
    }

    component.addAttributes({ 'data-provider': provider })
  }

  private parseSrc(component: Component) {
    const attributes = component.getAttributes()
    const provider = attributes['data-provider']
    const url = stringToUrl(attributes.src)

    if (!url) return

    const queryParams = url.searchParams
    const vQuery = queryParams.get('v')

    switch (provider) {
      case Providers.youtube: {
        let videoId: string

        if (vQuery) {
          videoId = vQuery
        } else {
          const paths = url.pathname.split('/').filter(Boolean)
          videoId = paths[paths.length - 1]!
        }

        url.host = 'www.youtube.com'
        url.pathname = `/embed/${videoId}`
        url.searchParams.set('enablejsapi', '1')
        url.searchParams.set('rel', '0')
        url.searchParams.delete('v')

        component.addAttributes({
          'data-video-id': videoId,
          src: url.toString(),
        })
        break
      }
      case Providers.panda: {
        url.searchParams.set('saveProgress', 'false')

        component.addAttributes({
          'data-video-id': vQuery,
          src: url.toString(),
        })
        break
      }
    }
  }
}

class Provider implements DomComponentConfiguration {
  config = {
    name: 'provider',
    changeProp: true,
    hidden: true,
  } satisfies TraitProperties

  private runtimeTraits: Array<string> = []

  handler(component: Component, editor: Editor) {
    this.updateTraits(component, editor)

    component.on('change:attributes:data-provider', (_) => {
      this.updateTraits(component, editor)
      loadVideo(component)
    })
  }

  private updateTraits(component: Component, editor: Editor) {
    this.runtimeTraits.forEach((trait) => component.removeTrait(trait))
    this.runtimeTraits = []

    const attributes = component.getAttributes()
    const provider = attributes['data-provider']

    let traits: DomComponentConfiguration[] = []

    switch (provider) {
      case Providers.youtube: {
        traits = [
          new Autoplay(),
          new Controls(),
          new Overlay(),
          new OverlayText(),
          new BlockPause(),
        ]

        break
      }

      case Providers.panda: {
        traits = [new Autoplay(), new Controls()]
      }
    }

    const getSourceIndex = () =>
      component.getTraits().findIndex((trait) => trait.getName() === this.config.name) || 1
    const parentName = component.getTrait(this.config.name).attributes.parentName

    if (traits.length > 0) {
      this.runtimeTraits = addRuntimeTraits({
        traits,
        component,
        editor,
        parentName,
        sourceIndex: getSourceIndex(),
      })
    }
  }
}

class Width implements DomComponentConfiguration {
  config = {
    name: 'width',
    changeProp: true,
    label: 'Largura',
    type: 'slider',
    max: 100,
    units: ['px', '%'],
    default: { [Devices.mobile]: '100%', [Devices.desktop]: '640px' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component) {
    const traitName = this.config.name

    component.on(`change:${traitName}`, (_, newValue: Record<string, string>) => {
      const video = component.closestType('cm-video')

      if (!video) return

      const data = {
        component: video,
        cssProperty: 'width',
        value: newValue,
      }

      if (newValue.remove) {
        removeResponsiveStyle(data)
        return
      }

      addResponsiveStyle(data)
    })
  }
}

class Height implements DomComponentConfiguration {
  config = {
    name: 'height',
    changeProp: true,
    label: 'Altura',
    type: 'slider',
    max: 100,
    units: ['px', '%'],
    default: { [Devices.mobile]: '350px', [Devices.desktop]: '350px' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component) {
    const traitName = this.config.name

    component.on(`change:${traitName}`, (_, newValue: Record<string, string>) => {
      const video = component.closestType('cm-video')

      if (!video) return

      const data = {
        component: video,
        cssProperty: 'height',
        value: newValue,
      }

      if (newValue.remove) {
        removeResponsiveStyle(data)
        return
      }

      addResponsiveStyle(data)
    })
  }
}

class Timer implements DomComponentConfiguration {
  config = {
    name: 'data-timer',
    label: 'Tempo de início',
    description: 'Defina o minuto do vídeo em que deseja exibir a próxima seção de informação ',
    attributes: {
      inputProps: {
        type: 'time-countdown',
        step: '1',
      },
    },
    type: 'time-countdown',
  } satisfies TraitProperties

  handler() {}
}

class ShowElements implements DomComponentConfiguration {
  config = {
    name: 'data-show',
    label: 'Exibir',
    type: 'select-component',
    description:
      'Os itens serão exibidos quando chegar ao tempo configurado.Ex: botões, links, etc.',
    attributes: {
      multiSelect: true,
    },
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    let previousValue: string = component.getAttributes()[this.config.name] || ''

    component.on(`change:attributes:${this.config.name}`, (_, value: string) => {
      const elementsId = value.split(',')
      const previousElementsId = previousValue.split(',')

      const idsToRemove = previousElementsId.filter((id) => !elementsId.includes(id))

      const components = Array.from(new Set(elementsId.concat(previousElementsId)))
        .map((id) => editor.Components.getById(id))
        .filter(Boolean)

      components.forEach((currentComponent) => {
        if (idsToRemove.includes(currentComponent.getId())) {
          currentComponent.removeClass('start-hidden')

          return
        }

        currentComponent.addClass('start-hidden')
      })

      previousValue = value
    })
  }
}

class HideElements implements DomComponentConfiguration {
  config = {
    name: 'data-hide',
    label: 'Esconder',
    type: 'select-component',
    description:
      'Os itens serão escondidos quando chegar ao tempo configurado.Ex: botões, links, etc.',
    attributes: {
      multiSelect: true,
    },
  } satisfies TraitProperties

  handler() {}
}

class VideoPlayerTraits {
  source = new Source()
  provider = new Provider()
  width = new Width()
  height = new Height()
  timer = new Timer()
  show = new ShowElements()
  hide = new HideElements()
}

function loadVideo(videoPlayerComponent: Component) {
  setTimeout(
    () =>
      window.dispatchEvent(
        new CustomEvent('load-video', {
          detail: {
            iframeId: videoPlayerComponent.getId(),
            videoId: videoPlayerComponent.getAttributes()['data-video-id'],
          },
        }),
      ),
    1000,
  )
}

export function VideoPlayerComponent(editor: Editor): DefineComponent {
  const videoPlayerTraits = new VideoPlayerTraits()
  const toggleElementTraits = new ToggleElementTraits()

  const stylable = selectSectors('border', 'borderRadius', 'margin', 'shadow', 'padding')

  const traits = assembleTraitProperties([
    {
      name: 'video-settings',
      type: 'group-divider',
      label: 'Configurações de vídeo',
      children: [
        videoPlayerTraits.source.config,
        videoPlayerTraits.provider.config,
        videoPlayerTraits.width.config,
        videoPlayerTraits.height.config,
      ],
    },
    {
      name: 'timer-settings',
      type: 'group-divider',
      label: 'Configurações de temporizador',
      children: [
        videoPlayerTraits.timer.config,
        toggleElementTraits.show.config,
        toggleElementTraits.hide.config,
      ],
    },
  ])

  return {
    id: videoPlayerId,
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return

        return el.classList.contains(videoPlayerId)
      },
      model: {
        defaults: {
          delegate: {
            remove: (component) => component.closestType('cm-video'),
            copy: (component) => component.closestType('cm-video'),
            move: (component) => component.closestType('cm-video'),
          },
          traits,
          layerable: false,
          stylableIds: stylable,
          ...getDefaultTraitsValue(traits),
        },
        getName() {
          return 'Player'
        },
        init() {
          videoPlayerTraits.source.handler(this)
          videoPlayerTraits.provider.handler(this, editor)
          videoPlayerTraits.width.handler(this)
          videoPlayerTraits.height.handler(this)
          toggleElementTraits.show.handler(this, editor)

          editor.on('component:deselected component:selected', (component: Component) => {
            if (component.attributes.type !== videoPlayerId) {
              return
            }

            component.view?.el.classList.add('gjs-no-pointer')
          })
        },
        updated() {
          this.view?.el.classList.add('gjs-no-pointer')
        },
      },
      view: {
        onRender() {
          this.el.classList.add('gjs-no-pointer')

          loadVideo(this.model)
        },
      },
    },
  }
}

export function VideoComponent(editor: Editor): DefineComponent {
  return {
    id: 'cm-video',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return

        return el.classList.contains('cm-video')
      },
      model: {
        defaults: {
          delegate: {
            select: (component) => component.findType('cm-video-player')[0],
          },
        },
        getName() {
          return 'Vídeo'
        },
        updated() {
          const blocker = this.find('.cm-video-blocker')[0]

          if (blocker) {
            blocker.set('layerable', false)
          }
        },
        init() {
          editor.on('component:remove:before', (component: Component) => {
            if (component.getId() !== this.getId()) return

            const player = this.find('.cm-video-player')[0]
            player?.addAttributes({ 'data-show': '' })
          })
        },
      },
      view: {
        onRender() {
          const blocker = this.model.find('.cm-video-blocker')[0]

          if (blocker) {
            blocker.set('layerable', false)
          }
        },
      },
    },
  }
}
