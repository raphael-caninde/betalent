import type { Component, Editor, TraitProperties } from 'grapesjs'

import { RawIcons } from '../../lib/raw-icons'
import {
  addRuntimeTraits,
  Devices,
  getTraitsFromOptions,
  handleCssTrait,
} from '../../lib/traits-helpers'
import type { DomComponentConfiguration } from '../contracts'

class Width implements DomComponentConfiguration<{ target?: Component }> {
  config = {
    name: 'width',
    changeProp: true,
    placeholder: 'auto',
    label: 'Comprimento',
    type: 'slider',
    default: { [Devices.desktop]: 'auto', [Devices.mobile]: 'auto' },
    units: ['px', '%'],
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor, options?: { target?: Component }) {
    handleCssTrait({
      source: component,
      target: options?.target || component,
      editor,
      cssProperty: 'width',
      traitName: this.config.name,
    })
  }
}

class Height implements DomComponentConfiguration<{ target?: Component }> {
  config = {
    name: 'height',
    changeProp: true,
    placeholder: 'auto',
    label: 'Altura',
    type: 'slider',
    default: { [Devices.desktop]: 'auto', [Devices.mobile]: 'auto' },
    units: ['px', '%'],
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor, options?: { target?: Component }) {
    handleCssTrait({
      source: component,
      target: options?.target || component,
      editor,
      cssProperty: 'height',
      traitName: this.config.name,
    })
  }
}

class Ratio implements DomComponentConfiguration<{ target?: Component }> {
  private width: Width = new Width()
  private height: Height = new Height()

  config = {
    name: 'ratio',
    type: 'options',
    changeProp: true,
    label: 'Proporção',
    options: [
      {
        id: crypto.randomUUID(),
        value: 'auto',
        label: RawIcons.ratioAuto,
        traits: [this.width],
      },
      {
        id: crypto.randomUUID(),
        value: '1 / 1',
        label: RawIcons.ratio1_1,
        traits: [this.width],
      },
      {
        id: crypto.randomUUID(),
        value: '16 / 9',
        label: RawIcons.ratio16_9,
        traits: [this.width],
      },
      {
        id: crypto.randomUUID(),
        value: '9 / 16',
        label: RawIcons.ratio9_16,
        traits: [this.width],
      },
      {
        id: crypto.randomUUID(),
        value: 'custom',
        label: '...',
        traits: [this.width, this.height],
      },
    ],
    default: { [Devices.desktop]: 'auto', [Devices.mobile]: 'auto' },
    isStyle: true,
  } satisfies TraitProperties

  private getSelectedDevice(editor: Editor) {
    return editor.em.Devices.getSelected()?.id || Devices.desktop
  }

  handler(component: Component, editor: Editor, options?: { target?: Component }) {
    const id = this.config.name

    const currentPreviousValue = component.get(id) || this.config.default
    const traitsToAdd = getTraitsFromOptions(
      this.config.options,
      currentPreviousValue[this.getSelectedDevice(editor)],
    )
    const parentName = component.getTrait(id).attributes.parentName

    const getSourceIndex = () =>
      component.getTraits().findIndex((trait) => trait.getName() === this.config.name) || 1

    let currentNewTraits = addRuntimeTraits({
      traits: traitsToAdd,
      component,
      editor,
      sourceIndex: getSourceIndex(),
      parentName,
      options,
    })

    handleCssTrait({
      source: component,
      target: options?.target || component,
      editor,
      traitName: this.config.name,
      cssProperty: 'aspectRatio',
    })

    component.on(`change:${id}`, (_, newValue) => {
      currentNewTraits.forEach((traitName) => component.removeTrait(traitName))
      currentNewTraits = addRuntimeTraits({
        traits: getTraitsFromOptions(this.config.options, newValue[this.getSelectedDevice(editor)]),
        component,
        editor,
        sourceIndex: getSourceIndex(),
        parentName,
        options,
      })
    })
  }
}

class Align implements DomComponentConfiguration {
  config = {
    name: 'align',
    type: 'options',
    changeProp: true,
    label: 'Alinhamento',
    options: [
      {
        id: crypto.randomUUID(),
        label: RawIcons.alignLeft,
        value: 'left',
      },
      {
        id: crypto.randomUUID(),
        label: RawIcons.alignCenter,
        value: 'center',
      },
      {
        id: crypto.randomUUID(),
        label: RawIcons.alignRight,
        value: 'right',
      },
    ],
    default: 'left',
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      traitName: this.config.name,
      cssProperty: 'textAlign',
    })
  }
}

class Fit implements DomComponentConfiguration<{ target?: Component }> {
  config = {
    name: 'fit',
    label: 'Ajustar',
    type: 'select',
    changeProp: true,
    options: [
      {
        id: crypto.randomUUID(),
        label: 'Preencher',
        value: 'fill',
      },
      {
        id: crypto.randomUUID(),
        label: 'Conter',
        value: 'contain',
      },
      {
        id: crypto.randomUUID(),
        label: 'Cobrir',
        value: 'cover',
      },
      {
        id: crypto.randomUUID(),
        label: 'Diminuir gradativamente',
        value: 'scale-down',
      },
    ],
    default: { [Devices.desktop]: 'fill', [Devices.mobile]: 'fill' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor, options?: { target?: Component }) {
    handleCssTrait({
      source: component,
      target: options?.target || component,
      editor,
      traitName: this.config.name,
      cssProperty: 'objectFit',
    })
  }
}

class Gap implements DomComponentConfiguration {
  config = {
    name: 'gap',
    label: 'Espaçamento',
    type: 'slider',
    changeProp: true,
    min: 0,
    max: 100,
    step: 1,
    default: '0px',
    units: ['px'],
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      traitName: this.config.name,
      cssProperty: 'gap',
    })
  }
}

class BorderStyle implements DomComponentConfiguration {
  config = {
    name: 'border-style',
    label: 'Estilo da linha',
    type: 'options',
    changeProp: true,
    options: [
      {
        id: crypto.randomUUID(),
        label: RawIcons.borderSolid,
        value: 'solid',
      },
      {
        id: crypto.randomUUID(),
        label: RawIcons.borderDashed,
        value: 'dashed',
      },
      {
        id: crypto.randomUUID(),
        label: RawIcons.borderDotted,
        value: 'dotted',
      },
    ],
    default: 'solid',
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      traitName: this.config.name,
      cssProperty: 'borderStyle',
    })
  }
}

export class StyleTraits {
  width = new Width()
  height = new Height()
  ratio = new Ratio()
  align = new Align()
  fit = new Fit()
  gap = new Gap()
  borderStyle = new BorderStyle()
}
