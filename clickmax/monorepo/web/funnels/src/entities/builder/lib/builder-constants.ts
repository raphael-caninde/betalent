import type { XYPosition } from 'reactflow'

export const nodeWidth = 322
export const conditionalNodeWidth = 361
export const nodeHeight = 360
export const nodeHeightInitial = 324
export const imageNodeHeight = 242
export const infoHeight = 82
export const analyticsHeight = 36

export const nodeOffsets: XYPosition = {
  x: 218,
  y: 220,
}

export const productMarkers = {
  upsell: 'arrow-upsell-marker',
  downsell: 'arrow-downsell-marker',
  disconnected: 'arrow-disconnected-marker',
}

export const conditionalMarkers = {
  upsell: 'arrow-upsell-conditional-marker',
  downsell: 'arrow-downsell-conditional-marker',
  disconnected: 'arrow-disconnected-conditional-marker',
}

/* export const builderColors = {
  upsell: '#64B24C',
  downsell: '#D7A420',
  disconnected: '#CC2C26',
} */

export const builderColors = {
  upsell: '#989EA4',
  downsell: '#989EA4',
  disconnected: '#CC2C26',
}

export const builderConditionalColors = {
  upsell: '#78BB00',
  downsell: '#C5004C',
  disconnected: '#CC2C26',
}

export const nodeHandles = {
  top: 'top',
  right: 'right',
  left: 'left',
  left2: 'left-2',
  bottom: 'bottom',
  truthy: 'truthy',
  falsy: 'falsy',
} as const

export const productNodeBase = {
  type: 'product',
} as const

export const conditionalNodeBase = {
  type: 'conditional',
} as const

export const minZoom = 0.5
export const maxZoom = 0.9
