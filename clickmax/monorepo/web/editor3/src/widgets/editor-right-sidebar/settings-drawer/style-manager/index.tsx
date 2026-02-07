import { type StylesResultProps, useEditor } from '@grapesjs/react'
import { PropertyAccordion } from '@/entities/editor/ui/property-accordion'
import { useStyleGuideContext } from '@/entities/style-guide/model/context'
import type { StyleGuide } from '@/entities/style-guide/model/contracts'
import { StylePropertyField } from '../style-property-field'

export function StyleManager({ sectors }: StylesResultProps) {
  const editor = useEditor()
  const { snapshot: styleGuideSnapshot } = useStyleGuideContext()

  const stylableIds = editor.getSelected()?.attributes.stylableIds || []
  const filteredSectors = sectors
    .filter((sector) => stylableIds.includes(sector.getId()))
    .sort((a, b) => {
      const indexA = stylableIds.indexOf(a.getId())
      const indexB = stylableIds.indexOf(b.getId())

      return indexA - indexB
    })

  return (
    <div>
      {filteredSectors.map((sector) => {
        const isAllCompositeProperty = sector
          .getProperties()
          .every((property) => property.getType() === 'composite')

        const compositeProperty = isAllCompositeProperty
          ? sector.getProperties().find((property) => property.getType() === 'composite')
          : undefined

        return (
          <PropertyAccordion
            key={sector.getId()}
            summary={sector.getName()}
            hasValue={sector.getProperties({ withValue: true }).length > 0}
            onClear={compositeProperty?.canClear() ? () => compositeProperty.clear() : undefined}
          >
            {sector.getProperties().map((property) => (
              <StylePropertyField
                key={property.getId()}
                property={property}
                styleGuide={styleGuideSnapshot.list.data[0]!.configs as Mutable<StyleGuide>}
              />
            ))}
          </PropertyAccordion>
        )
      })}
    </div>
  )
}
