import type { Component } from 'vue'

export type TableStructure = {
  header: string
  field: string
  component?: Component | null
  componentAction?: (data?: any) => void
  sort?: string
  specificField?: string
  classProps?: string
  buttonLabel?: string
}[]
