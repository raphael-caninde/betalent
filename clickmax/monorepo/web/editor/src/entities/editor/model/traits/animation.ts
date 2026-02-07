import type { Component, Editor, TraitProperties } from 'grapesjs'
import { Devices, handleCssTrait } from '../../lib/traits-helpers'
import type { DomComponentConfiguration } from '../contracts'

class AnimationName implements DomComponentConfiguration {
  config = {
    id: 'animation-name',
    name: 'animation-name',
    type: 'select',
    label: 'Animação',
    options: [
      {
        id: crypto.randomUUID(),
        label: 'Nenhuma',
        value: 'none',
      },
      {
        id: crypto.randomUUID(),
        label: 'Fade In',
        value: 'fade-in-animation',
      },
      {
        id: crypto.randomUUID(),
        label: 'Glide In',
        value: 'glide-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Expand In',
        value: 'expand-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Bounce In',
        value: 'bounce-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Fold In',
        value: 'fold-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Puff In',
        value: 'puff-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Spin In',
        value: 'spin-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Flip In',
        value: 'flip-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Slide In',
        value: 'slide-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Turn In',
        value: 'turn-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Float In',
        value: 'float-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Reveal',
        value: 'reveal',
      },
      {
        id: crypto.randomUUID(),
        label: 'Rocking',
        value: 'rocking',
      },
      {
        id: crypto.randomUUID(),
        label: 'Bouncing',
        value: 'bouncing',
      },
      {
        id: crypto.randomUUID(),
        label: 'Wobble',
        value: 'wobble',
      },
      {
        id: crypto.randomUUID(),
        label: 'Elevate',
        value: 'elevate',
      },
    ],
    default: 'none',
    changeProp: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'animationName',
      traitName: this.config.name,
    })
  }
}

class AnimationTime implements DomComponentConfiguration {
  config = {
    id: 'animation-time',
    name: 'animation-time',
    type: 'select',
    label: 'Temporização',
    options: [
      {
        id: crypto.randomUUID(),
        label: 'Ease',
        value: 'ease',
      },
      {
        id: crypto.randomUUID(),
        label: 'Linear',
        value: 'linear',
      },
      {
        id: crypto.randomUUID(),
        label: 'Ease In',
        value: 'ease-in',
      },
      {
        id: crypto.randomUUID(),
        label: 'Ease Out',
        value: 'ease-out',
      },
      {
        id: crypto.randomUUID(),
        label: 'Ease In Out',
        value: 'ease-in-out',
      },
    ],
    default: 'ease',
    changeProp: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'animationTimingFunction',
      traitName: this.config.name,
    })
  }
}

class AnimationDirection implements DomComponentConfiguration {
  config = {
    id: 'animation-direction',
    name: 'animation-direction',
    type: 'select',
    label: 'Direção da animação',
    options: [
      {
        id: crypto.randomUUID(),
        label: 'Normal',
        value: 'normal',
      },
      {
        id: crypto.randomUUID(),
        label: 'Reverse',
        value: 'reverse',
      },
      {
        id: crypto.randomUUID(),
        label: 'Alternate',
        value: 'alternate',
      },
      {
        id: crypto.randomUUID(),
        label: 'Alternate Reverse',
        value: 'alternate-reverse',
      },
    ],
    default: 'normal',
    changeProp: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'animationDirection',
      traitName: this.config.name,
    })
  }
}

class AnimationDuration implements DomComponentConfiguration {
  config = {
    id: 'animation-duration',
    name: 'animation-duration',
    changeProp: true,
    type: 'slider',
    label: 'Duração',
    min: 0,
    max: 10000,
    step: 10,
    units: ['ms'],
    default: { [Devices.mobile]: '0ms', [Devices.desktop]: '0ms' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'animationDuration',
      traitName: this.config.name,
    })
  }
}

class AnimationDelay implements DomComponentConfiguration {
  config = {
    id: 'animation-delay',
    name: 'animation-delay',
    changeProp: true,
    type: 'slider',
    label: 'Atraso',
    min: 0,
    max: 10000,
    step: 10,
    units: ['ms'],
    default: { [Devices.mobile]: '0ms', [Devices.desktop]: '0ms' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'animationDelay',
      traitName: this.config.name,
    })
  }
}

class AnimationLoop implements DomComponentConfiguration {
  config = {
    id: 'animation-iteration-count',
    name: 'animation-iteration-count',
    type: 'select',
    label: 'Loop',
    options: [
      {
        id: crypto.randomUUID(),
        label: 'Sim',
        value: 'infinite',
      },
      {
        id: crypto.randomUUID(),
        label: 'Não',
        value: 'unset',
      },
    ],
    changeProp: true,
    default: 'unset',
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'animationIterationCount',
      traitName: this.config.name,
    })
  }
}

export class AnimationTraits {
  animationName = new AnimationName()
  animationTime = new AnimationTime()
  animationDirection = new AnimationDirection()
  animationDuration = new AnimationDuration()
  animationDelay = new AnimationDelay()
  animationLoop = new AnimationLoop()
}
