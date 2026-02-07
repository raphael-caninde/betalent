import type { GenerateAiTextBodyChangeType } from '@clickmax/editor-sdk'
import type React from 'react'

export type TextAiFunctionsType = {
  label: string
  type: (typeof GenerateAiTextBodyChangeType)[keyof typeof GenerateAiTextBodyChangeType]
  icon: React.JSX.Element
}
