import { useDebounce } from '@uidotdev/usehooks'
import { useMemo, useState } from 'react'
import type { UserComponent } from '@/entities/user/lib/user-component-store'
import { searchIntoString } from '@/shared/lib/search'
import { InputSearch } from '@/shared/ui/input-search'
import {
  getEditorTopbarHeight,
  SEARCH_CONTAINER_MARGIN,
  useGetHeightOffset,
} from '../../lib/editor-helpers'
import { ElementBlock } from '../element-blocks'

interface TemplateManagerProps {
  onSelect: (param: { model: Record<string, string>; css: string }) => void
  blocks: UserComponent[]
  tabListHeight: number
}

export function UserComponentManager({ onSelect, blocks, tabListHeight }: TemplateManagerProps) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  const baseHeight = getEditorTopbarHeight() + tabListHeight + SEARCH_CONTAINER_MARGIN
  const { getRef, height } = useGetHeightOffset(baseHeight)

  const blocksToList = useMemo(() => {
    return blocks.filter((block) => searchIntoString(debouncedSearch, block.label))
  }, [blocks, debouncedSearch])

  return (
    <>
      <div ref={getRef} style={{ marginTop: SEARCH_CONTAINER_MARGIN }}>
        <InputSearch onChange={(event) => setSearch(event.target.value)} />
      </div>

      <ul
        className="hide-scrollbar grid auto-rows-max grid-cols-2 gap-4 overflow-auto py-6"
        style={{
          maxHeight: `calc(100vh - ${height}px)`,
        }}
      >
        {blocksToList.map(({ css, label, model, slug, media }) => (
          <ElementBlock
            key={slug}
            label={label}
            media={media}
            onSelect={() => onSelect({ css, model })}
          />
        ))}
      </ul>
    </>
  )
}
