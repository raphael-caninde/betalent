import type {
  AddComponentTypeOptions,
  Block,
  BlockProperties,
  Component,
  Editor,
  TraitProperties,
} from 'grapesjs'

export interface DomComponentConfiguration<Options = unknown> {
  config: TraitProperties
  handler: (component: Component, editor: Editor, options: Options) => void
}

export interface DefineComponent {
  id: string
  definition: AddComponentTypeOptions
}

export type Blocks = Array<[string, Block[]]>

export interface StackTraitOption {
  value: string
  label: string
}

export interface BlockDefinition {
  id: string
  properties: BlockProperties
}
export type BlockManager = Editor['BlockManager']
