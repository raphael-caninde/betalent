import type { Component, Editor, TraitProperties } from 'grapesjs'
import { html } from '@/shared/lib/tagged-template-literals'
import { isValidElementNode } from '../../lib/editor-helpers'
import {
  addRuntimeTraits,
  assembleTraitProperties,
  getDefaultTraitsValue,
  getTraitsFromOptions,
} from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

export class ShowName implements DomComponentConfiguration {
  config = {
    name: 'name-input',
    label: 'Mostrar campo de nome',
    type: 'options',
    default: 'show',
    options: [
      { id: 'show', label: 'Habilitar', value: 'show' },
      { id: 'hidden', label: 'Desabilitar', value: 'hidden' },
    ],
  }
  handler(component: Component) {
    const name = this.config.name

    component.on(`change:attributes:${name}`, (currentComponent: Component, value: string) => {
      const inputArray = currentComponent.find('label > .cm-input')

      const input = inputArray?.filter((inputItem) => {
        return inputItem.attributes.attributes?.name === 'fullName'
      })[0]

      const container = input?.parent()

      const emailInputs = currentComponent.find('label > .cm-input')
      const emailInput = emailInputs?.find(
        (emailItem) => emailItem.attributes.attributes?.name === 'email',
      )
      const indexEmail = emailInput?.index()
      if (!indexEmail) return

      if (value === 'hidden') {
        container?.remove()
      } else {
        currentComponent.append(
          html`<label class="cm-label">
							Nome
							<input type="text" class="cm-input" name="fullName" required />
						</label>`,
          { at: indexEmail - 1 },
        )
      }
    })
  }
}

export class ShowPhone implements DomComponentConfiguration {
  config = {
    name: 'phone-input',
    label: 'Mostrar campo de telefone',
    type: 'options',
    default: 'show',
    options: [
      { id: 'show', label: 'Habilitar', value: 'show' },
      { id: 'hidden', label: 'Desabilitar', value: 'hidden' },
    ],
  }
  handler(component: Component) {
    const name = this.config.name

    component.on(`change:attributes:${name}`, (currentComponent: Component, value: string) => {
      const inputArray = currentComponent.find('label > .cm-input')

      const input = inputArray?.filter((inputItem) => {
        return inputItem.attributes.attributes?.name === 'telephone'
      })[0]

      const container = input?.parent()

      const emailInputs = currentComponent.find('label > .cm-input')
      const emailInput = emailInputs?.find(
        (emailItem) => emailItem.attributes.attributes?.name === 'email',
      )
      const indexEmail = emailInput?.index()
      if (!indexEmail) return

      if (value === 'hidden') {
        container?.remove()
      } else {
        currentComponent.append(
          html`<label class="cm-label">
							Telefone
							<input type="tel" class="cm-input" name="telephone" required />
						</label>`,
          { at: indexEmail + 1 },
        )
      }
    })
  }
}

export class ShowNotRobot implements DomComponentConfiguration {
  config = {
    name: 'not-robot',
    label: 'Não sou um robô',
    type: 'options',
    default: 'show',
    options: [
      { id: 'show', label: 'Habilitar', value: 'show' },
      { id: 'hidden', label: 'Desabilitar', value: 'hidden' },
    ],
  }
  handler(component: Component) {
    const name = this.config.name

    component.on(`change:attributes:${name}`, (currentComponent: Component, value: string) => {
      const checkboxInputArray = currentComponent.find('label > .cm-checkbox')

      const checkboxInput = checkboxInputArray?.filter((checkboxInputItem) => {
        return checkboxInputItem.attributes.attributes?.name === 'checkbox-robot'
      })[0]

      const checkboxContainer = checkboxInput?.parent()

      const buttonArray = currentComponent.find('button')
      const buttonSubmit = buttonArray && buttonArray.length > 0 ? buttonArray[0] : undefined
      const indexButtonSubmit = buttonSubmit?.index()

      if (value === 'hidden') {
        if (checkboxContainer) {
          checkboxContainer.remove()
        }
      } else if (typeof indexButtonSubmit === 'number') {
        currentComponent.append(
          html`<label class="cm-label cm-checkbox__label">
        <input
          type="checkbox"
          class="cm-checkbox"
          name="checkbox-robot"
          required
        />
        Não sou um robô</label>`,
          { at: indexButtonSubmit },
        )
      }
    })
  }
}

export class Redirect implements DomComponentConfiguration {
  config = {
    name: 'action',
    label: 'Link para o redirecionamento',
    type: 'url',
    default: '',
    changeProp: true,
  }
  handler(component: Component) {
    const name = this.config.name

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.addAttributes({ action: `?redirect_link=${value}` })
    })
  }
}

class RedirectAction implements DomComponentConfiguration {
  config = {
    name: 'redirect-action',
    label: 'Redirecionamento',
    changeProp: true,
    type: 'select',
    options: [
      {
        label: 'Próxima página do funil',
        value: 'none',
        id: 'none',
      },
      {
        id: 'custom-url',
        label: 'Ir para',
        value: 'custom-url',
        traits: [new Redirect()] as Array<DomComponentConfiguration>,
      },
    ],
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    const traitName = this.config.name
    const parentName = component.getTrait(traitName).attributes.parentName
    const traitsToAdd = getTraitsFromOptions(this.config.options, component.get(traitName))

    const getSourceIndex = () =>
      component.getTraits().findIndex((trait) => trait.getName() === traitName) || 1

    let runtimeTraits = addRuntimeTraits({
      traits: traitsToAdd,
      component,
      editor,
      sourceIndex: getSourceIndex(),
      parentName,
    })

    component.on(`change:${traitName}`, (_, value: string) => {
      runtimeTraits.forEach((trait) => component.removeTrait(trait))

      runtimeTraits = addRuntimeTraits({
        traits: getTraitsFromOptions(this.config.options, value),
        component,
        editor,
        sourceIndex: getSourceIndex(),
        parentName,
      })
    })
  }
}

class FormTraits {
  showName = new ShowName()
  showPhone = new ShowPhone()
  showNotRobot = new ShowNotRobot()
  redirect = new RedirectAction()
}

export function FormComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const formTraits = new FormTraits()
  const sectors = selectSectors(
    'typography',
    'background',
    'dimensions',
    'padding',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-form',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-form')
      },
      model: {
        defaults: {
          stylableIds: sectors,
          droppable: false,
          propagate: ['droppable'],
          resizable: {
            cl: true,
            cr: true,
            tl: false,
            bl: false,
            bc: false,
            br: false,
            tc: false,
            tr: false,
            maxDim: 200,
            unitWidth: '%',
            step: 5,
            keyWidth: 'width',
            currentUnit: false,
          },
          traits: assembleTraitProperties([
            {
              name: 'form-config',
              label: 'Configurações de Formulário',
              type: 'group-divider',
              children: [
                formTraits.showName.config,
                formTraits.showPhone.config,
                formTraits.showNotRobot.config,
                formTraits.redirect.config,
              ],
            },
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
          ...getDefaultTraitsValue([
            formTraits.showName.config,
            formTraits.showPhone.config,
            formTraits.showNotRobot.config,
            formTraits.redirect.config,
          ]),
        },
        getName() {
          return 'Formulário'
        },
        init() {
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.border.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
          formTraits.showName.handler(this)
          formTraits.showPhone.handler(this)
          formTraits.showNotRobot.handler(this)
          formTraits.redirect.handler(this, editor)

          const arrayComponents = this.components()
          arrayComponents.map((component: Component) => {
            component.set({
              removable: false,
              copyable: false,
              draggable: false,
            })
            component.components()?.map((subComponents: Component) =>
              subComponents.set({
                removable: false,
                copyable: false,
                draggable: false,
              }),
            )
          })

          const button = arrayComponents.last()
          button.removeTrait('button-action')
        },
      },
      view: {
        updateContent() {
          const content = this.model.get('content')
          this.$('.cm-form').html(content || '')
        },
      },
    },
  }
}
