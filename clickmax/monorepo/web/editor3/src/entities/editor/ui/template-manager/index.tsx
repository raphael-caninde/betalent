import type { BlocksResultProps } from '@grapesjs/react'
import { useDebounce } from '@uidotdev/usehooks'
import { useMemo, useState } from 'react'
import { searchIntoString } from '@/shared/lib/search'
import { Button } from '@/shared/ui/button'
import { InputSearch } from '@/shared/ui/input-search'
import {
  getEditorTopbarHeight,
  SEARCH_CONTAINER_MARGIN,
  useGetHeightOffset,
} from '../../lib/editor-helpers'
import type { Blocks } from '../../model/contracts'
import { TemplateBlocks } from '../template-blocks'

interface TemplateManagerProps {
  mapCategoryBlocks: BlocksResultProps['mapCategoryBlocks']
  onSelect: (blockId: string) => void
  tabListHeight: number
}

const TemplateCategoryNames = {
  Headlines: 'Headlines',
  SubHeadlines: 'Subheadlines',
  Vsl: 'VSL (Vídeo)',
  UrgencyBar: 'Barra de Urgência',
  OfferPaymentBonuses: 'Oferta',
  Pitch: 'Pitch',
  EvidenceTestimonials: 'Depoimentos',
  AgreementsGuarantees: 'Garantia',
  History: 'História',
  BannersImages: 'Banners',
  QuestionsAnswers: 'Q&A',
  Advertorial: 'Advertorial',
  Button: 'Botão',
  TermsOfUse: 'Termos de Uso',
  Footer: 'Rodapé',
  Lead: 'Lead',
  Quiz: 'Quiz',
  Form: 'Formulário',
  PopUp: 'Pop-Up',
  Stamp: 'Selo',
  Others: 'Outros',
}

export function TemplateManager({
  mapCategoryBlocks,
  onSelect,
  tabListHeight,
}: TemplateManagerProps) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [currentCategory, setCurrentCategory] = useState('')

  const baseHeight = getEditorTopbarHeight() + tabListHeight + SEARCH_CONTAINER_MARGIN

  const { getRef, height } = useGetHeightOffset(baseHeight)

  const parsedCategoryBlocks = Array.from(mapCategoryBlocks)

  const categoriesToList = useMemo(() => {
    const assembledBlocks: Blocks = []

    for (const [category, blocks] of parsedCategoryBlocks) {
      const newBlocks = blocks
        .filter((block) => block.attributes.attributes?.template)
        .filter((block) => searchIntoString(debouncedSearch, block.getLabel()))

      if (category.toLowerCase().includes(currentCategory.toLowerCase())) {
        assembledBlocks.push([category, newBlocks])
      }
    }

    return assembledBlocks
      .filter(([, blocks]) => blocks.length > 0)
      .sort((a, b) => {
        const order = Object.keys(TemplateCategoryNames)
        return order.indexOf(a[0]) - order.indexOf(b[0])
      })
  }, [currentCategory, debouncedSearch, parsedCategoryBlocks])

  const categories = categoriesToList
    .map(([currentCategories]) => ({
      label: currentCategories,
      value: currentCategories,
    }))
    .filter(({ label }) => Boolean(label))

  const allBlocks = categoriesToList.flatMap(([_, _blocks]) => _blocks)

  return (
    <div>
      <div
        className="flex flex-col gap-4"
        ref={getRef}
        style={{ marginTop: SEARCH_CONTAINER_MARGIN }}
      >
        <InputSearch onChange={(event) => setSearch(event.target.value)} />

        <div className="flex flex-wrap gap-2">
          {categories.map(({ label, value }) => (
            <Button
              key={value}
              className="max-w-max rounded-2xl border-[2px] border-primary-600 px-3 py-[7px]"
              variant={currentCategory === value ? 'solid' : 'outline'}
              onClick={() => {
                setCurrentCategory((current) => (current === value ? '' : value))
              }}
            >
              {TemplateCategoryNames[label as keyof typeof TemplateCategoryNames]}
            </Button>
          ))}
        </div>

        <p className="font-semibold text-gray-700 text-xs">
          {allBlocks.length} resultado
          {allBlocks.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div
        className="hide-scrollbar flex w-full flex-col gap-8 overflow-auto pt-4 pb-6"
        style={{ maxHeight: `calc(100vh - ${height}px)` }}
      >
        {categoriesToList.map(([category, blocks]) => (
          <TemplateBlocks
            blocks={blocks}
            key={`category-${category}`}
            category={`${TemplateCategoryNames[category as keyof typeof TemplateCategoryNames]}`}
            onSelect={(blockId) => onSelect(blockId)}
          />
        ))}
      </div>
    </div>
  )
}
