import type { Component, Editor } from 'grapesjs'
import { html } from '@/shared/lib/tagged-template-literals'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

export class ShowHideNameField implements DomComponentConfiguration {
  config = {
    name: 'name-field',
    label: 'Nome',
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
      const labelField = currentComponent.find('#name-label')[0]
      const inputField = currentComponent.find('#name-field')[0]

      const indexLabel = currentComponent.find('label')[0]?.index()

      if (value === 'hidden') {
        labelField?.remove()
        inputField?.remove()
      } else {
        currentComponent.append(
          html`
							<label id="name-label" class="cm-label"> Nome </label>
							<input
								id="name-field"
								type="text"
								class="cm-input"
								name="fullName"
								required
							/>
						`,
          { at: indexLabel },
        )
      }
    })
  }
}

export class ShowHideEmailField implements DomComponentConfiguration {
  config = {
    name: 'email-field',
    label: 'E-mail',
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
      const labelField = currentComponent.find('#email-label')[0]
      const inputField = currentComponent.find('#email-field')[0]

      const indexLabel = currentComponent.find('label')[0]?.index()

      if (value === 'hidden') {
        labelField?.remove()
        inputField?.remove()
      } else {
        currentComponent.append(
          html`
							<label id="email-label" class="cm-label"> E-mail </label>
							<input
								id="email-field"
								type="email"
								class="cm-input"
								name="email"
								required
							/>
						`,
          { at: indexLabel },
        )
      }
    })
  }
}

export class ShowHidePhoneField implements DomComponentConfiguration {
  config = {
    name: 'phone-field',
    label: 'Telefone',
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
      const labelField = currentComponent.find('#phone-label')[0]
      const inputField = currentComponent.find('#phone-field')[0]

      const indexLabel = currentComponent.find('label')[0]?.index()

      if (value === 'hidden') {
        labelField?.remove()
        inputField?.remove()
      } else {
        currentComponent.append(
          html`
							<label id="phone-label" class="cm-label"> Telefone </label>
							<div id="phone-field">
								<div style="width:20%; float:left;">
									<select class="cm-select cm-flag" name="country">
										<option>+55</option>
									</select>
								</div>
								<div style="width:80%; float:left;">
									<input
										type="text"
										class="cm-input"
										name="phone"
										placeholder=""
										required
									/>
								</div>
							</div>
						`,
          { at: indexLabel },
        )
      }
    })
  }
}

export class ShowHideCityField implements DomComponentConfiguration {
  config = {
    name: 'city-field',
    label: 'Cidade',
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
      const labelField = currentComponent.find('#city-label')[0]
      const inputField = currentComponent.find('select')[0]

      const indexLabel = currentComponent.find('label')[0]?.index()

      if (value === 'hidden') {
        labelField?.remove()
        inputField?.remove()
      } else {
        currentComponent.append(
          html`
							<label id="city-label" class="cm-label"> Cidade </label>
							<select class="cm-select" name="select" required>
								<option class="cm-select-option" value="">
									Selecione sua cidade
								</option>
							</select>
						`,
          { at: indexLabel },
        )
      }
    })
  }
}

export class ShowHideInformationAuthorize implements DomComponentConfiguration {
  config = {
    name: 'information-authorize',
    label: 'LGPD',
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
      const checkboxInput = currentComponent.find('label > .cm-checkbox')[0]
      const checkboxContainer = checkboxInput?.parent()

      const indexButtonSubmit = currentComponent.find('button')[0]?.index()

      if (value === 'hidden') {
        checkboxContainer?.remove()
      } else {
        currentComponent.append(
          html`<label class="cm-label cm-checkbox__label">
							<input
								type="checkbox"
								class="cm-checkbox"
								name="checkbox"
								required
							/>
							Autorizo armazenamento de informações para resposta à minha
							consulta.
						</label> `,
          { at: indexButtonSubmit },
        )
      }
    })
  }
}

export class ShowHidePrivacyPolicy implements DomComponentConfiguration {
  config = {
    name: 'privacy-policy',
    label: 'Privacidade',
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
      const checkboxInput = currentComponent.find('label > .cm-checkbox')[0]
      const checkboxContainer = checkboxInput?.parent()

      const indexButtonSubmit = currentComponent.find('button')[0]?.index()

      if (value === 'hidden') {
        checkboxContainer?.remove()
      } else {
        currentComponent.append(
          html`<label class="cm-label cm-checkbox__label">
							<input
								type="checkbox"
								class="cm-checkbox"
								name="checkbox"
								required
							/>
							Concordo com a política de privacidade.
						</label> `,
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

class FormCaptureTraits {
  showHideNameField = new ShowHideNameField()
  showHideEmailField = new ShowHideEmailField()
  showHidePhoneField = new ShowHidePhoneField()
  showHideCityField = new ShowHideCityField()
  showHideInformationAuthorize = new ShowHideInformationAuthorize()
  showHidePrivacyPolicy = new ShowHidePrivacyPolicy()
  redirect = new Redirect()
}

export function FormCaptureComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const formCaptureTraits = new FormCaptureTraits()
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
    id: 'cm-form-lead',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-form-lead')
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
                formCaptureTraits.showHideNameField.config,
                formCaptureTraits.showHideEmailField.config,
                formCaptureTraits.showHidePhoneField.config,
                formCaptureTraits.showHideCityField.config,
                formCaptureTraits.showHideInformationAuthorize.config,
                formCaptureTraits.showHidePrivacyPolicy.config,
                formCaptureTraits.redirect.config,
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
            formCaptureTraits.showHideNameField.config,
            formCaptureTraits.showHideEmailField.config,
            formCaptureTraits.showHidePhoneField.config,
            formCaptureTraits.showHideCityField.config,
            formCaptureTraits.showHideInformationAuthorize.config,
            formCaptureTraits.showHidePrivacyPolicy.config,
            formCaptureTraits.redirect.config,
          ]),
        },
        getName() {
          return 'Formulário'
        },
        init() {
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.border.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
          formCaptureTraits.showHideNameField.handler(this)
          formCaptureTraits.showHideEmailField.handler(this)
          formCaptureTraits.showHidePhoneField.handler(this)
          formCaptureTraits.showHideCityField.handler(this)
          formCaptureTraits.showHideInformationAuthorize.handler(this)
          formCaptureTraits.showHidePrivacyPolicy.handler(this)
          formCaptureTraits.redirect.handler(this)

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
          this.$('.cm-form-lead').html(content || '')
        },
      },
    },
  }
}
