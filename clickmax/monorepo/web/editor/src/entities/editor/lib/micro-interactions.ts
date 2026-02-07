import type { Component } from 'grapesjs'

export const getBorderStyles = (component: Component | undefined) => {
  switch (component?.attributes?.type) {
    case 'wrapper':
    case 'cm-section':
    case 'cm-popup-content':
      return 'border-primary-600 border-dashed rounded-[8px]'

    case 'cm-column':
      return 'border-green-600'

    default:
      return 'border-yellow-800'
  }
}

export const getPlacerBackgroundStyles = (component: Component | undefined) => {
  switch (component?.attributes?.type) {
    case 'wrapper':
    case 'cm-section':
    case 'cm-popup-content':
      return 'bg-primary-600'

    case 'cm-column':
      return 'bg-green-600'

    default:
      return 'bg-yellow-800'
  }
}

export const getToolbarBackgroundStyles = (component: Component | undefined) => {
  switch (component?.attributes?.type) {
    case 'wrapper':
    case 'cm-section':
    case 'cm-popup-content':
      return 'bg-primary-100'

    case 'cm-column':
      return 'bg-green-100'

    default:
      return 'bg-yellow-100'
  }
}
