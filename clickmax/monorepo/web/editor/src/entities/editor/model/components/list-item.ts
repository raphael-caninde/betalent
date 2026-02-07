import type { DefineComponent } from '../contracts'
import { selectSectors } from '../sectors'

export function ListItemComponent(): DefineComponent {
  const sectors = selectSectors('typography')

  return {
    id: 'cm-list-item',
    definition: {
      isComponent: (el) => {
        return el.tagName === 'LI'
      },
      model: {
        defaults: {
          traits: [],
          stylableIds: sectors,
          attributes: {
            class: 'cm-list-item',
          },
        },
        getName() {
          return 'Item'
        },
      },
    },
  }
}
