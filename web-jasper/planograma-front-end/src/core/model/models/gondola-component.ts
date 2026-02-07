import type { FixtureType } from '@/core/infra/service/planograms-service'

import type { GondulaProduct } from './planogram-products'

export interface AssembledGondola {
  gondolaId: string
  shelves: {
    shelfId: string
    products: GondulaProduct[]
  }[]
}

export interface Gondola {
  id?: number
  fixtureType?: FixtureType
  observation?: string
  storeId?: number
  structure: string
  productsPlanogram: GondulaProduct[]
  flowDirection?: string
}

export interface Shelf {
  align: string
  color: string
  height: number
}

export interface Module {
  depth: string
  width: number
  height: number
  shelves: { [key: number]: Shelf }
}

export type Structure = { [key: string]: Module }

export interface GondolaComponentProps {
  isCreation?: boolean
  productEanSelected?: string
  clickOnProducts?: (product: GondulaProduct) => void
  contextMenuIsActive?: boolean
  zoomIsDisabled?: boolean
}

export type Alignment = 'start' | 'end' | 'center' | 'space-between'
