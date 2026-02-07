import NiceModal from '@ebay/nice-modal-react'
import { type BlocksResultProps, useEditor } from '@grapesjs/react'
import { useDebounce } from '@uidotdev/usehooks'
import { useMemo, useState } from 'react'
import { searchIntoString } from '@/shared/lib/search'
import { InputSearch } from '@/shared/ui/input-search'
import {
  getEditorTopbarHeight,
  SEARCH_CONTAINER_MARGIN,
  useGetHeightOffset,
} from '../../lib/editor-helpers'
import type { Blocks } from '../../model/contracts'
import { ElementBlock } from '../element-blocks'

interface TemplateManagerProps {
  mapCategoryBlocks: BlocksResultProps['mapCategoryBlocks']
  onSelect: (blockId: string) => void
  tabListHeight: number
}

export function ElementManager({
  mapCategoryBlocks,
  onSelect,
  tabListHeight,
}: TemplateManagerProps) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  const baseHeight = getEditorTopbarHeight() + tabListHeight + SEARCH_CONTAINER_MARGIN

  const { getRef, height } = useGetHeightOffset(baseHeight)

  const editor = useEditor()

  const parsedCategoryBlocks = Array.from(mapCategoryBlocks)

  const blocksToList = useMemo(() => {
    const assembledBlocks: Blocks = []

    for (const [category, blocks] of parsedCategoryBlocks) {
      const newBlocks = blocks
        .filter(
          (block) =>
            !block.attributes.attributes?.template &&
            !block.attributes.attributes?.hidden &&
            !block.attributes.attributes?.userComponent,
        )
        .filter((block) => searchIntoString(debouncedSearch, block.getLabel()))

      assembledBlocks.push([category, newBlocks])
    }

    return assembledBlocks.filter(([, blocks]) => blocks.length > 0)
  }, [debouncedSearch, parsedCategoryBlocks])

  const checkoutArray = editor.getWrapper()?.find('.cm-checkout-info')
  const summaryArray = editor.getWrapper()?.find('.cm-summary-info')

  const isCheckoutActive = checkoutArray && checkoutArray?.length > 0
  const isSummaryActive = summaryArray && summaryArray?.length > 0

  const handleBlockDisable = (blockId: string) => {
    if (isCheckoutActive && blockId === 'Checkout') {
      return true
    }
    if (isSummaryActive && blockId === 'summary') {
      return true
    }

    return false
  }

  return (
    <>
      <div ref={getRef} style={{ marginTop: SEARCH_CONTAINER_MARGIN }}>
        <InputSearch onChange={(event) => setSearch(event.target.value)} />
      </div>

      <ul
        className="hide-scrollbar overflow-auto py-6"
        style={{
          maxHeight: `calc(100vh - ${height}px)`,
        }}
      >
        {blocksToList.map(([category, blocks]) => {
          return (
            <div key={category} className="mt-10 first:mt-0">
              <p className="mb-4 font-semibold text-black-base text-xs uppercase">{category}</p>

              <div className="grid auto-rows-max grid-cols-3 gap-4 md:grid-cols-4">
                {blocks.map((block) => (
                  <ElementBlock
                    key={block.getId()}
                    label={block.getLabel() || ''}
                    media={block.getMedia() || ''}
                    onSelect={() => {
                      const modal = block.attributes.attributes?.modal
                      if (modal?.name) {
                        void NiceModal.show(modal.name, modal.data)

                        return
                      }

                      onSelect(block.getId())
                    }}
                    disabled={handleBlockDisable(block.getId())}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </ul>
    </>
  )
}
