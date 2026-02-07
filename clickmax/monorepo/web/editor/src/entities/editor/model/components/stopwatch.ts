import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'
import { ToggleElementTraits } from '../traits/toggle-element'

function toggleSeparator(component: Component, editor: Editor) {
  setTimeout(() => {
    editor.UndoManager.skip(() => {
      const components = Array.from(component.components())

      Array.from(component.find('.cm-stopwatch-separator')).forEach((separator) =>
        separator.addClass('not-visible'),
      )

      const filteredComponents = components.filter((child) => {
        const childElement = child.getEl()

        const elementIsVisible = childElement?.checkVisibility()
        const elementIsAllowed = ['hours', 'minutes', 'seconds'].includes(
          childElement?.getAttribute('data-unit') || '',
        )

        if (!elementIsAllowed || !elementIsVisible) {
          return false
        }

        return true
      })

      filteredComponents.forEach((child, index) => {
        if (index === filteredComponents.length - 1) return

        const separatorIndex = components.indexOf(child) + 1

        const separator = components[separatorIndex]

        if (separator) {
          separator.removeClass('not-visible')
        }
      })
    })
  }, 300)
}

function handleBlockVisibility({
  editor,
  component,
  unity,
  traitName,
}: {
  editor: Editor
  component: Component
  unity: string
  traitName: string
}) {
  function toggleVisibility(visible: boolean) {
    const block = component.find(`[data-unit="${unity}"]`)[0]

    if (!block) return

    if (visible) {
      block.addClass('visible-block')

      return
    }

    block.removeClass('visible-block')
  }

  editor.on('component:mount', (mounted: Component) => {
    if (mounted.getId() === component.getId()) {
      toggleVisibility(component.getAttributes()[traitName])
    }
  })

  component.on(`change:attributes:${traitName}`, (_, newValue) => {
    toggleVisibility(newValue)
  })
}

class EndDate implements DomComponentConfiguration {
  config = {
    name: 'data-end-date',
    label: 'Data do fim',
    type: 'date',
    placeholder: 'Dia do fim',
    default: '',
  }
  handler() {}
}

class EndTime implements DomComponentConfiguration {
  config = {
    name: 'data-end-time',
    label: 'Hora do fim',
    type: 'time',
    placeholder: 'Hora do fim',
    default: '',
  }
  handler() {}
}

class ShowYears implements DomComponentConfiguration {
  config = {
    name: 'data-show-years',
    label: 'Exibir anos',
    type: 'checkbox',
    default: false,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleBlockVisibility({
      editor,
      component,
      unity: 'years',
      traitName: this.config.name,
    })
  }
}

class ShowMonths implements DomComponentConfiguration {
  config = {
    name: 'data-show-months',
    label: 'Exibir meses',
    type: 'checkbox',
    default: false,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleBlockVisibility({
      editor,
      component,
      unity: 'months',
      traitName: this.config.name,
    })
  }
}

class ShowWeeks implements DomComponentConfiguration {
  config = {
    name: 'data-show-weeks',
    label: 'Exibir semanas',
    type: 'checkbox',
    default: false,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleBlockVisibility({
      editor,
      component,
      unity: 'weeks',
      traitName: this.config.name,
    })
  }
}

class ShowDays implements DomComponentConfiguration {
  config = {
    name: 'data-show-days',
    label: 'Exibir dias',
    type: 'checkbox',
    default: false,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleBlockVisibility({
      editor,
      component,
      unity: 'days',
      traitName: this.config.name,
    })
  }
}

class ShowHours implements DomComponentConfiguration {
  config = {
    name: 'data-show-hours',
    label: 'Exibir horas',
    type: 'checkbox',
    default: false,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleBlockVisibility({
      editor,
      component,
      unity: 'hours',
      traitName: this.config.name,
    })
  }
}

class ShowMinutes implements DomComponentConfiguration {
  config = {
    name: 'data-show-minutes',
    label: 'Exibir minutos',
    type: 'checkbox',
    default: false,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleBlockVisibility({
      editor,
      component,
      unity: 'minutes',
      traitName: this.config.name,
    })
  }
}

class ShowSeconds implements DomComponentConfiguration {
  config = {
    name: 'data-show-seconds',
    label: 'Exibir segundos',
    type: 'checkbox',
    default: false,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleBlockVisibility({
      editor,
      component,
      unity: 'seconds',
      traitName: this.config.name,
    })
  }
}

class ShowSeparator implements DomComponentConfiguration {
  config = {
    name: 'data-show-separators',
    label: 'Exibir dois pontos de horas',
    type: 'checkbox',
    default: false,
  } satisfies TraitProperties

  handler() {}
}

class StopwatchTraits {
  endDate = new EndDate()
  endTime = new EndTime()
  showYears = new ShowYears()
  showMonths = new ShowMonths()
  showWeeks = new ShowWeeks()
  showDays = new ShowDays()
  showHours = new ShowHours()
  showMinutes = new ShowMinutes()
  showSeconds = new ShowSeconds()
  showSeparator = new ShowSeparator()
}

function setupStopwatch(component: Component) {
  setTimeout(
    () =>
      window.dispatchEvent(
        new CustomEvent('setup-stopwatch', {
          detail: component.getId(),
        }),
      ),
    300,
  )
}

export function StopwatchComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const stopwatchTraits = new StopwatchTraits()
  const toggleElementTraits = new ToggleElementTraits()

  const sectors = selectSectors(
    'background',
    'padding',
    'margin',
    'border',
    'borderRadius',
    'shadow',
  )

  return {
    id: 'cm-stopwatch',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-stopwatch')
      },
      model: {
        defaults: {
          editable: false,
          propagate: ['editable'],
          stylableIds: sectors,
          traits: assembleTraitProperties([
            stopwatchTraits.endDate.config,
            stopwatchTraits.endTime.config,
            {
              name: 'actions',
              label: 'Ações do Temporizador',
              type: 'group-divider',
              children: [toggleElementTraits.show.config, toggleElementTraits.hide.config],
            },
            {
              name: 'display-settings',
              label: 'Display settings',
              type: 'group-divider',
              children: [
                stopwatchTraits.showYears.config,
                stopwatchTraits.showMonths.config,
                stopwatchTraits.showWeeks.config,
                stopwatchTraits.showDays.config,
                stopwatchTraits.showHours.config,
                stopwatchTraits.showMinutes.config,
                stopwatchTraits.showSeconds.config,
                stopwatchTraits.showSeparator.config,
              ],
            },
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [
                styleGuideTraits.border.config,
                styleGuideTraits.corner.config,
                styleGuideTraits.shadow.config,
              ],
            },
          ]),
        },
        getName() {
          return 'Contador'
        },
        init() {
          stopwatchTraits.showYears.handler(this, editor)
          stopwatchTraits.showMonths.handler(this, editor)
          stopwatchTraits.showWeeks.handler(this, editor)
          stopwatchTraits.showDays.handler(this, editor)
          stopwatchTraits.showHours.handler(this, editor)
          stopwatchTraits.showMinutes.handler(this, editor)
          stopwatchTraits.showSeconds.handler(this, editor)
          toggleElementTraits.show.handler(this, editor)
          styleGuideTraits.border.handler(this, editor)
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)

          editor.on('component:remove:before', (component: Component) => {
            if (component.getId() !== this.getId()) return

            this.addAttributes({ 'data-show': '' })
          })
        },
        updated(property) {
          if (property !== 'traits') return

          setupStopwatch(this)
          toggleSeparator(this, editor)
        },
      },
      view: {
        onRender() {
          setupStopwatch(this.model)
        },
      },
    },
  }
}
