import type { Component, Editor, TraitProperties } from 'grapesjs'
import type { TypographyTypes } from '@/entities/style-guide/model/config/typography'
import {
  BACKGROUND_COLOR_STYLE_GUIDE_ATTRIBUTE,
  BORDER_STYLE_GUIDE_ATTRIBUTE,
  CORNER_STYLE_GUIDE_ATTRIBUTE,
  SHADOW_STYLE_GUIDE_ATTRIBUTE,
  TYPOGRAPHY_STYLE_GUIDE_ATTRIBUTE,
} from '@/shared/model/style-guide-variables'
import { handleStyleGuideTrait } from '../../lib/traits-helpers'
import type { DomComponentConfiguration } from '../contracts'

class Shadow implements DomComponentConfiguration {
  config = {
    label: 'Sombra',
    name: SHADOW_STYLE_GUIDE_ATTRIBUTE,
    type: 'options',
    changeProp: true,
    options: [
      {
        id: crypto.randomUUID(),
        value: 'style1',
        label: '1',
      },
      {
        id: crypto.randomUUID(),
        value: 'style2',
        label: '2',
      },
      {
        id: crypto.randomUUID(),
        value: 'style3',
        label: '3',
      },
    ],
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const traitName = this.config.name
    const defaultValue = this.config.default

    handleStyleGuideTrait({
      attributeName: traitName,
      component,
      defaultValue,
      traitName,
    })
  }
}

class Typography implements DomComponentConfiguration {
  constructor(type: TypographyTypes) {
    this.config = {
      label: 'Tipografia',
      name: `${TYPOGRAPHY_STYLE_GUIDE_ATTRIBUTE}-${type}`,
      type: 'options',
      changeProp: true,
      options: [
        {
          id: crypto.randomUUID(),
          value: 'small',
          label: 'P',
        },
        {
          id: crypto.randomUUID(),
          value: 'medium',
          label: 'M',
        },
        {
          id: crypto.randomUUID(),
          value: 'large',
          label: 'G',
        },
        {
          id: crypto.randomUUID(),
          value: 'extraLarge',
          label: 'XG',
        },
      ],
      default: 'small',
    } satisfies TraitProperties
  }
  config: TraitProperties

  handler(component: Component, _editor: Editor) {
    const traitName = this.config.name!
    const defaultValue = this.config.default!

    handleStyleGuideTrait({
      attributeName: traitName,
      component,
      defaultValue,
      traitName,
    })
  }
}

class Corner implements DomComponentConfiguration {
  config = {
    label: 'Cantos',
    name: CORNER_STYLE_GUIDE_ATTRIBUTE,
    type: 'options',
    changeProp: true,
    options: [
      {
        id: crypto.randomUUID(),
        value: 'style1',
        label: '1',
      },
      {
        id: crypto.randomUUID(),
        value: 'style2',
        label: '2',
      },
      {
        id: crypto.randomUUID(),
        value: 'style3',
        label: '3',
      },
    ],
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const traitName = this.config.name
    const defaultValue = this.config.default

    handleStyleGuideTrait({
      attributeName: traitName,
      component,
      defaultValue,
      traitName,
    })
  }
}

class Border implements DomComponentConfiguration {
  config = {
    label: 'Borda',
    name: BORDER_STYLE_GUIDE_ATTRIBUTE,
    type: 'options',
    changeProp: true,
    options: [
      {
        id: crypto.randomUUID(),
        value: 'style1',
        label: '1',
      },
      {
        id: crypto.randomUUID(),
        value: 'style2',
        label: '2',
      },
      {
        id: crypto.randomUUID(),
        value: 'style3',
        label: '3',
      },
    ],
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const traitName = this.config.name
    const defaultValue = this.config.default

    handleStyleGuideTrait({
      attributeName: traitName,
      component,
      defaultValue,
      traitName,
    })
  }
}

class BackgroundColor implements DomComponentConfiguration {
  config = {
    label: 'Cor de fundo',
    name: BACKGROUND_COLOR_STYLE_GUIDE_ATTRIBUTE,
    changeProp: true,
    type: 'select-color',
  } satisfies TraitProperties

  handler(component: Component) {
    const traitName = this.config.name

    handleStyleGuideTrait({
      attributeName: traitName,
      component,
      traitName,
    })
  }
}

export class StyleGuideTraits {
  shadow = new Shadow()
  typographyContent = new Typography('content')
  typographyHeadline = new Typography('headline')
  typographySubheadline = new Typography('subheadline')
  corner = new Corner()
  border = new Border()
  backgroundColor = new BackgroundColor()
}
