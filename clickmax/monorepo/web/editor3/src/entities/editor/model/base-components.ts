import type {
  Component,
  ComponentStackItem,
  ComponentView,
  ComponentViewDefinition,
  Editor,
} from 'grapesjs'
import { addVisibilitySpot, limitComponentHeightIfExceeded } from '../lib/editor-helpers'
import { Devices, handleCssTrait } from '../lib/traits-helpers'
import type { DefineComponent } from '../model/contracts'
import {
  AccordionComponent,
  AccordionContentComponent,
  AccordionHeaderComponent,
} from './components/accordion'
import { Button2Component, ButtonComponent } from './components/button'
import { CheckboxComponent } from './components/checkbox'
import { CheckmarkButtonComponent } from './components/checkmark-button'
import { CheckmarkCheckboxComponent } from './components/checkmark-checkbox'
import { CheckoutComponent, CheckoutInfoComponent } from './components/checkout'
import { ColumnComponent } from './components/column'
import { DivisorComponent } from './components/divisor'
import { FAQComponent } from './components/faq'
import { FormComponent } from './components/form'
import { FormCaptureComponent } from './components/form-capture'
import { IconComponent } from './components/icon'
import { ImageComponent } from './components/image'
import { InputComponent } from './components/input'
import { LabelComponent } from './components/label'
import { LinkComponent } from './components/link'
import { ListComponent } from './components/list'
import { ListItemComponent } from './components/list-item'
import { Popup, PopupComponent, PopupContent, PopupOverlay } from './components/popup'
import { ProgressBarComponent } from './components/progress-bar'
import { RowComponent } from './components/row'
import { SectionComponent } from './components/section'
import { SelectComponent } from './components/select'
import { StopwatchComponent } from './components/stopwatch'

import { SummaryComponent, SummaryInfoComponent } from './components/summary'
import { HeadlineTextComponent, SubheadlineTextComponent, TextComponent } from './components/text'
import { VideoComponent, VideoPlayerComponent } from './components/video'
import { VideoPopupComponent } from './components/video-popup'
import { selectSectors } from './sectors'
import { AnimationTraits } from './traits/animation'

const componentsDefinition: Array<(editor: Editor) => DefineComponent> = [
  ImageComponent,
  RowComponent,
  ColumnComponent,
  ButtonComponent,
  Button2Component,
  HeadlineTextComponent,
  SubheadlineTextComponent,
  TextComponent,
  IconComponent,
  SelectComponent,
  ListItemComponent,
  ListComponent,
  DivisorComponent,
  StopwatchComponent,
  LinkComponent,
  ProgressBarComponent,
  InputComponent,
  VideoPlayerComponent,
  VideoComponent,
  SectionComponent,
  AccordionComponent,
  AccordionContentComponent,
  AccordionHeaderComponent,
  FAQComponent,
  FormComponent,
  FormCaptureComponent,
  LabelComponent,
  CheckboxComponent,
  VideoPopupComponent,
  CheckoutComponent,
  CheckoutInfoComponent,
  PopupComponent,
  PopupContent,
  PopupOverlay,
  Popup,
  CheckmarkButtonComponent,
  CheckmarkCheckboxComponent,
  SummaryComponent,
  SummaryInfoComponent,
]

function getHeight(id: string) {
  switch (id) {
    case 'cm-section':
    case 'cm-row':
      return '56px'
    case 'cm-popup-content':
    case 'cm-column':
      return '100%'
    case 'wrapper':
      return '720px'
    default:
      return 'inherit'
  }
}

function getMinHeight(id: string) {
  switch (id) {
    case 'cm-column':
      return '56px'
    case 'cm-popup-content':
      return '130px'
    default:
      return 'inherit'
  }
}

function getWidth(id: string) {
  switch (id) {
    case 'cm-row':
    case 'cm-column':
    case 'cm-popup-content':
      return '100%'
    default:
      return 'inherit'
  }
}

function handleViewStyles({
  type,
  view,
}: {
  type: ComponentStackItem
  view: ComponentViewDefinition & ComponentView
}) {
  const document = view.frameView.getHead()

  if (!document) return

  const style = document.querySelector(`style[data-type="${type.id}"]`)

  const shouldShowEmptyState = ['wrapper', 'cm-column', 'cm-section', 'cm-popup-content'].includes(
    type.id,
  )

  if (shouldShowEmptyState && !style) {
    const height = getHeight(type.id)

    document.insertAdjacentHTML(
      'beforeend',
      `
		<style data-type="${type.id}">
		 ${type.id === 'wrapper' ? `[data-gjs-type="${type.id}"] {min-height: ${height}}` : ''}
		 [data-gjs-type="${type.id}"]:empty:after {
				content: "Adicionar novo elemento";
				display: flex;
				justify-content: center;
				align-items: center;
				height: ${height};
				width: ${getWidth(type.id)};
				min-height: ${getMinHeight(type.id)};
				background-color: #F4F5F5;
        border: 1px dashed #DEE0E2;
        border-radius: 12px;
			}
		 </style>
		`,
    )
  }
}

function handleGlobalTraits({
  type,
  model,
  editor,
}: {
  type: ComponentStackItem
  model: Component
  editor: Editor
}) {
  const animationTraits = new AnimationTraits()
  const blockMarginTop = ['cm-video-player'].includes(type.id)

  if (!blockMarginTop) {
    model.addTrait(
      [
        {
          id: 'margin-top',
          name: 'margin-top',
          type: 'slider',
          label: 'Margem superior',
          changeProp: true,
          min: -100,
          max: 100,
          step: 1,
          default: {
            [Devices.mobile]: '0px',
            [Devices.desktop]: '0px',
          },
          isStyle: true,
        },
        animationTraits.animationName.config,
        animationTraits.animationTime.config,
        animationTraits.animationDirection.config,
        animationTraits.animationDuration.config,
        animationTraits.animationDelay.config,
        animationTraits.animationLoop.config,
      ],
      { at: 0 },
    )

    handleCssTrait({
      target: model,
      cssProperty: 'marginTop',
      traitName: 'margin-top',
      editor,
    })
  }

  animationTraits.animationName.handler(model, editor)
  animationTraits.animationTime.handler(model, editor)
  animationTraits.animationDirection.handler(model, editor)
  animationTraits.animationDuration.handler(model, editor)
  animationTraits.animationDelay.handler(model, editor)
  animationTraits.animationLoop.handler(model, editor)
}

export function baseComponents(editor: Editor) {
  const components = editor.Components

  for (const componentDefinition of componentsDefinition) {
    const componentToAdd = componentDefinition(editor)

    components.addType(componentToAdd.id, componentToAdd.definition)
  }

  components.getTypes().forEach((type) => {
    const viewPrototype = type?.view.prototype

    components.addType(type.id, {
      model: type.model,
      view: {
        onRender(...args) {
          if (viewPrototype) viewPrototype.onRender.apply(this, args)

          handleViewStyles({ type, view: this })
          handleGlobalTraits({ editor, type, model: this.model })

          if (type.id === 'text') {
            this.model.removeTrait('title')
            this.model.getName = () => 'Texto'
            this.model.set('stylableIds', selectSectors('typography', 'padding', 'textShadow'))
          }

          if (type.id === 'default') {
            this.model.removeTrait('title')

            this.model.set(
              'stylableIds',
              selectSectors(
                'background',
                'border',
                'borderRadius',
                'margin',
                'padding',
                'shadow',
                'typography',
              ),
            )
          }

          if (type.id === 'wrapper') {
            this.model.removeTrait('title')
            this.model.set('stylableIds', selectSectors('background'))
          }

          this.model.addAttributes({ id: this.model.getId() })

          setTimeout(() => {
            limitComponentHeightIfExceeded(this.model)
            addVisibilitySpot(editor, this.model)
          }, 500)
        },
      },
    })
  })
}
