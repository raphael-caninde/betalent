import { type TraitsResultProps, useEditor } from '@grapesjs/react'
import type { Component, Trait } from 'grapesjs'
import { useStyleGuideContext } from '@/entities/style-guide/model/context'
import type { StyleGuide } from '@/entities/style-guide/model/contracts'
import { TraitPropertyField } from '../trait-property-field'

const defaultTraits: Array<string | number> = ['id']
const defaultAnimationTraits: Array<string | number> = [
  'margin-left',
  'animation-name',
  'animation-time',
  'animation-direction',
  'animation-duration',
  'animation-delay',
  'animation-iteration-count',
]

interface TraitManagerProps extends TraitsResultProps {
  type: 'specific' | 'default' | 'animation'
}

export function TraitManager({ traits, type }: TraitManagerProps) {
  const editor = useEditor()
  const { snapshot: styleGuideSnapshot } = useStyleGuideContext()

  const filteredTraits = traits.filter((trait: Trait) => {
    if (type === 'specific') {
      return !defaultTraits.includes(trait.id) && !defaultAnimationTraits.includes(trait.id)
    }

    if (type === 'animation') {
      return defaultAnimationTraits.includes(trait.id)
    }

    return defaultTraits.includes(trait.id)
  })

  const nestedTraits = filteredTraits.filter((trait) => trait.attributes.parentName)

  const assembledTraits = filteredTraits
    .filter((trait) => !trait.attributes.parentName)
    .map((trait) => {
      const currentTraitName = trait.attributes.name

      const matchedTraits = nestedTraits.filter(
        (nestedTrait) => nestedTrait.attributes.parentName === currentTraitName,
      )

      if (matchedTraits.length > 0) {
        trait.attributes.nestedTraits = matchedTraits
      }

      return trait
    })

  const invalidTags = ['path', 'br', 'b', 'u', 'i', 'strike', 'circle', 'svg']

  const allComponents: Array<Component> = []

  const layerData = editor.Layers.getLayerData(editor.Components.getWrapper() as Component)

  const { components } = layerData

  components.forEach((component) => {
    if (
      component.is('comment') ||
      component.is('textnode') ||
      invalidTags.includes(component.get('tagName')!)
    ) {
      return
    }

    allComponents.push(component)
  })

  return (
    <div className="mt-3 text-left">
      {(() => {
        if (!assembledTraits.length) {
          return type === 'specific' ? (
            assembledTraits.map((trait) => (
              <TraitPropertyField
                key={trait.getId()}
                trait={trait}
                allComponents={allComponents}
                styleGuide={styleGuideSnapshot.list.data[0]!.configs as Mutable<StyleGuide>}
              />
            ))
          ) : (
            <div className="p-5 font-semibold text-gray-900 text-sm">
              Nenhuma configuração disponível
            </div>
          )
        }

        return assembledTraits.map((trait) => (
          <TraitPropertyField
            key={trait.getId()}
            trait={trait}
            allComponents={allComponents}
            styleGuide={styleGuideSnapshot.list.data[0]!.configs as Mutable<StyleGuide>}
          />
        ))
      })()}
    </div>
  )
}
