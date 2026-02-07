import 'grapesjs'

declare module 'grapesjs' {
  export interface PropertyProps {
    units?: Array<string>
    min?: number
    options?: Array<{ id: string; label: string; title?: string }>
    properties?: (string | PropertyProps)[]
    detached?: boolean
  }

  export interface TraitProperties {
    parentName?: string
    nestedTraits?: Array<Trait>
    overrideName?: boolean
    units?: Array<string>
    hidden?: boolean
    disabled?: boolean
    description?: string
    isStyle?: boolean
  }

  export interface Property {
    isDetached: () => boolean
    getProperties: () => Property[]
  }

  export interface ComponentProperties {
    stylableIds?: Array<string>
    appendable?: boolean
  }

  export interface ComponentDefinition {
    stylableIds?: Array<string>
    delegate?: {
      select?: (component: Component) => Component | undefined
      remove?: (component: Component) => Component | undefined
      move?: (component: Component) => Component | undefined
      copy?: (component: Component) => Component | undefined
    }
  }
}
