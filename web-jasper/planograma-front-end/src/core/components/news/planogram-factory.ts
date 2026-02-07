import type { FixtureType } from '@/core/infra/service/planograms-service'
import type { AssembledGondola, Structure } from '@/core/model/models/gondola-component'

const typesWidth = {
  REFRIGERATOR: 218,
  EXHIBITOR: 276,
  CHEST_FREEZER: 430,
  FROZEN_ISLAND: 498
}

export const gondolaSettingsOptions = {
  width: [
    { label: '260', value: 260 },
    { label: '230', value: 230 },
    { label: '130', value: 130 },
    { label: '120', value: 120 },
    { label: '100', value: 100 },
    { label: '75', value: 75 },
    { label: '50', value: 50 }
  ],
  height: [
    { label: '190', value: 190 },
    { label: '160', value: 160 },
    { label: '140', value: 140 }
  ],
  depth: [
    { label: '100', value: 100 },
    { label: '40', value: 40 },
    { label: '30', value: 30 }
  ],
  colors: ['#7F7F7F', '#081F5C', '#B02418', '#CDCDCD', '#00998B', '#B77301', '#ED7C2F']
}

interface CreateNewStructure {
  depth: number
  height: number
  width: number
  color: undefined | string
  shelf: number
  module: number
  fixtureType?: FixtureType
}

export function createNewStructure(gondola: CreateNewStructure): Structure {
  const width =
    gondola.fixtureType && gondola.fixtureType in typesWidth
      ? typesWidth[gondola.fixtureType as keyof typeof typesWidth]
      : gondola.width

  return Array.from({ length: gondola.module }, () => ({
    type: 'model1',
    depth: '0.4',
    width,
    height: gondola.height,
    fixtureType: gondola.fixtureType,
    shelves: Array.from({ length: gondola.shelf }, () => ({
      align: 'justify',
      color: gondola.color,
      height: gondola.height / gondola.shelf
    })).reduce((acc: any, shelf, index) => {
      acc[index] = shelf
      return acc
    }, {})
  })).reduce((acc: any, gondola, index) => {
    acc[index] = gondola
    return acc
  }, {})
}

export function createNewGondola(gondola: CreateNewStructure): AssembledGondola[] {
  return Array.from({ length: gondola.module }, (_, gondolaIndex) => ({
    gondolaId: (gondolaIndex + 1).toString(),
    shelves: Array.from({ length: gondola.shelf }, (_, shelfIndex) => ({
      shelfId: (shelfIndex + 1).toString(),
      products: []
    }))
  }))
}
