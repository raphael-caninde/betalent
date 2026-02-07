import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import {
  addStyleToDesktop,
  assembleTraitProperties,
  getDefaultTraitsValue,
} from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

class Percentage implements DomComponentConfiguration {
  config = {
    name: 'percentage',
    label: 'Porcentagem',
    type: 'slider',
    changeProp: true,
    step: 1,
    min: 0,
    max: 100,
    unit: '%',
    default: 40,
  } satisfies TraitProperties
  handler(component: Component, _editor: Editor) {
    this.handlePercentage(component, component.get('percentage') || '')

    component.on(`change:${this.config.name}`, (_, value: string) => {
      this.handlePercentage(component, value)
    })
  }

  private handlePercentage(component: Component, value: string) {
    const background: string = component.get('background') || ''
    const progressBarBackground: string = component.get('progress-bar-background') || ''

    const gradientProgress = `linear-gradient(to right, ${progressBarBackground} ${value}%, ${background} ${value}%)`

    addStyleToDesktop({
      component,
      style: {
        background: gradientProgress,
      },
    })
  }
}

class Background implements DomComponentConfiguration {
  config = {
    name: 'background',
    label: 'Cor do fundo',
    type: 'color',
    changeProp: true,
    default: '#FFFFFF',
  } satisfies TraitProperties
  handler(component: Component, _editor: Editor) {
    component.on(`change:${this.config.name}`, (_, value: string) => {
      const percentage: string = component.get('percentage') || ''

      const progressBarBackground: string = component.get('progress-bar-background') || ''

      const gradientColorBackground = `linear-gradient(to right, ${progressBarBackground} ${percentage}%, ${value} ${percentage}%)`

      addStyleToDesktop({
        component,
        style: {
          background: gradientColorBackground,
        },
      })
    })
  }
}

class ProgressBarBackground implements DomComponentConfiguration {
  config = {
    name: 'progress-bar-background',
    label: 'Cor da barra de progresso',
    type: 'color',
    changeProp: true,
    default: '#3510ca',
  } satisfies TraitProperties
  handler(component: Component, _editor: Editor) {
    component.on(`change:${this.config.name}`, (_, value: string) => {
      const percentage: string = component.get('percentage') || ''

      const background: string = component.get('background') || ''

      const gradientProgressBarColor = `linear-gradient(to right, ${value} ${percentage}%, ${background} ${percentage}%)`
      addStyleToDesktop({
        component,
        style: {
          background: gradientProgressBarColor,
        },
      })
    })
  }
}

class ProgressBarTraits {
  percentage = new Percentage()
  background = new Background()
  progressBarBackground = new ProgressBarBackground()
  text = new Text()
}

export function ProgressBarComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const progressBarTraits = new ProgressBarTraits()
  const sectors = selectSectors('dimensions', 'typography', 'textShadow', 'border', 'padding')

  return {
    id: 'cm-progress-bar',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false
        return el.classList.contains('cm-progress-bar')
      },
      model: {
        defaults: {
          dropable: true,
          stylableIds: sectors,
          attributes: {
            'data-style-guide-typography-content': 'small',
          },
          traits: assembleTraitProperties([
            progressBarTraits.percentage.config,
            progressBarTraits.background.config,
            progressBarTraits.progressBarBackground.config,
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [
                styleGuideTraits.corner.config,
                styleGuideTraits.typographyContent.config,
                styleGuideTraits.shadow.config,
              ],
            },
          ]),
          ...getDefaultTraitsValue([
            progressBarTraits.percentage.config,
            progressBarTraits.background.config,
            progressBarTraits.progressBarBackground.config,
          ]),
        },
        getName() {
          return 'Barra de progresso'
        },
        init() {
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.typographyContent.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
          progressBarTraits.percentage.handler(this, editor)
          progressBarTraits.background.handler(this, editor)
          progressBarTraits.progressBarBackground.handler(this, editor)
        },
      },
      view: {
        init() {},
      },
    },
  }
}
