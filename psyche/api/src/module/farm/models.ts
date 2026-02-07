export type createFarmModel = {
  name: string
  phone?: string | null
  zipCode: string
  address: string
  neighborhood: string
  number?: string | null
  complement?: string | null
  city: string
  uf: string
}

export type updateFarmModel = {
  name?: string
  phone?: string | null
  zipCode?: string
  address?: string
  neighborhood?: string
  number?: string | null
  complement?: string | null
  city?: string
  uf?: string
}

export type createFieldPlotModel = {
  name: string
  cropId: string
  variety: string
  notes?: string | null
  polygon: {
    x: number
    y: number
  }[]
}

export type updateFieldPlotModel = {
  name?: string
  variety?: string
  notes?: string | null
  cropId?: string
  polygon?: { x: number; y: number }[]
}
