import { Button, Dropdown, Icons as IconsDS, Input } from '@clickmax/ui'
import { pageTypes } from '@clickmax/ui-config'
import type { ReactElement, ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import Icons from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import PageCreatorCard from '@/components/molecules/page-creator-card'
import PaginationStates from '@/components/molecules/pagination-states'
import RadioGroup from '@/components/molecules/radio-group'
import TemplatePageCard from '@/components/molecules/template-page-card'
import pageFilters from '@/constants/page-filters'
import pageOrders from '@/constants/page-orders'
import type { ListPageRequest } from '@/services/pages/pages-contract'
import { usePageFiltersQuery, usePageListQuery } from '@/services/pages/use-pages-query'
import { cn } from '@/shared/lib/classnames'
import {
  templatePageFiltersActions,
  templatePageFiltersStore,
} from '@/store/ducks/template-page-filters'
import { countTemplatesV2 } from '@/utils/count-templates'

interface ModalTemplatePageListProps {
  showPageCreatorCard: boolean
  onSelect: (key: string) => void
  onSelectKey: string
  showPackImages: boolean
  showPageTypeFilters: boolean
  projectSlug: string
  onSelectBlankPage: () => void
}

export default function ModalTemplatePageList({
  showPageCreatorCard,
  onSelect,
  onSelectKey,
  showPackImages,
  showPageTypeFilters,
  projectSlug,
  onSelectBlankPage,
}: ModalTemplatePageListProps) {
  const { t: translations } = useTranslation()
  const templatePagesT = translations('TemplatePages', {
    returnObjects: true,
  })
  const pageTypesT = translations('PageTypes', {
    returnObjects: true,
  })
  const filtersT = translations('CreateTemplatePage.Body', {
    returnObjects: true,
  })

  const { selectedPageTypeFilters, appliedDrawerFilters } = useSnapshot(templatePageFiltersStore)

  const orderMapping: {
    [key: string]: { column: string; order: 'ASC' | 'DESC' }
  } = {
    asc: { column: 'name', order: 'ASC' },
    desc: { column: 'name', order: 'DESC' },
    recent: { column: 'created_at', order: 'DESC' },
    popular: { column: 'popular', order: 'DESC' },
  }

  const typeFilterParam = useMemo(
    () => selectedPageTypeFilters.map((filter: { id: string }) => filter.id),
    [selectedPageTypeFilters],
  )

  const [selectedOrder, setSelectedOrder] = useState('recent')
  const [searchedTerm, setSearchedTerm] = useState<string>()
  const [filteredSearchedResults, setFilteredSearchedResults] = useState<
    { id: string; name: string }[]
  >([])

  const [isSearchedResultsDropdownOpen, setIsSearchedResultsDropdownOpen] = useState(false)

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { column, order } = orderMapping[
    selectedOrder.toLowerCase() as keyof typeof orderMapping
  ] || { column: '', order: 'ASC' }

  const { data: listAll, isPending: isPendingListAll } = usePageListQuery({
    page,
    perPage,
    order,
    column,
    ...(typeFilterParam?.length ? { type: typeFilterParam } : {}),
    projectSlug,
  } as unknown as ListPageRequest)

  const { data: pageFiltersData } = usePageFiltersQuery({
    projectSlug,
  })

  const allSelectedFilters = [
    ...selectedPageTypeFilters,
    ...appliedDrawerFilters.categories,
    ...appliedDrawerFilters.tags,
  ].filter(Boolean)

  const orders = Object.entries(pageOrders).map(([id, title]) => ({
    id,
    title: typeof title === 'string' ? title : '',
  }))
  const pageTypeFilters = Object.entries(pageTypes).map(([id, name]) => ({
    id,
    name: pageTypesT[name as keyof typeof pageTypesT],
  }))
  const categories = Object.entries(pageFilters.category).map(([id, name]) => ({
    id,
    name: filtersT[`Categories.${name}` as keyof typeof filtersT] as string,
  }))
  const themes = Object.entries(pageFilters.themes).map(([id, name]) => ({
    id,
    name: filtersT[`Themes.${name}` as keyof typeof filtersT] as string,
  }))
  const colors = Object.entries(pageFilters.color).map(([id, name]) => ({
    id,
    name: filtersT[`Colors.${name}` as keyof typeof filtersT] as string,
  }))
  const elements = Object.entries(pageFilters.elements).map(([id, name]) => ({
    id,
    name: filtersT[`Elements.${name}` as keyof typeof filtersT] as string,
  }))

  function handleSelectSearchBarFilters(filter: { id: string; name: string }) {
    templatePageFiltersActions.toggleSearchBarFilter(
      filter,
      pageTypeFilters,
      categories,
      themes,
      colors,
      elements,
    )
    setIsSearchedResultsDropdownOpen(false)
    setSearchedTerm('')
  }

  function handleSearchChange(e: { target: { value: string } }) {
    const term = e.target.value.toLowerCase()
    setSearchedTerm(term)

    setIsSearchedResultsDropdownOpen(true)

    if (term) {
      const typeResults = pageTypeFilters.filter(
        (filter) =>
          typeof filter.name === 'string' &&
          typeof filter.name === 'string' &&
          filter.name.toLowerCase().includes(term),
      )

      const themeResults = themes.filter(
        (filter) => typeof filter.name === 'string' && filter.name.toLowerCase().includes(term),
      )

      const colorResults = colors.filter(
        (filter) => typeof filter.name === 'string' && filter.name.toLowerCase().includes(term),
      )

      const elementResults = elements.filter(
        (filter) => typeof filter.name === 'string' && filter.name.toLowerCase().includes(term),
      )

      const categoryResults = categories.filter(
        (filter) => typeof filter.name === 'string' && filter.name.toLowerCase().includes(term),
      )

      const allResults = [
        ...typeResults,
        ...themeResults,
        ...colorResults,
        ...elementResults,
        ...categoryResults,
      ]

      setFilteredSearchedResults(allResults)
    } else {
      setFilteredSearchedResults([])
    }
  }

  function highlightText(text: string, term: string) {
    const regex = new RegExp(`(${term})`, 'gi')
    const textParts = text.split(regex)

    return textParts.map(
      (
        part:
          | string
          | number
          | boolean
          | ReactElement<string>
          | Iterable<ReactNode>
          | null
          | undefined,
      ) =>
        typeof part === 'string' && part.toLowerCase() === term.toLowerCase() ? (
          <span key={part} className="font-bold">
            {part}
          </span>
        ) : (
          part
        ),
    )
  }

  useEffect(() => {
    setPage(1)
  }, [])

  if (isPendingListAll) {
    return <Skeleton.Table className="h-[136px] w-full rounded-[4px]" />
  }

  return (
    <div className="flex w-full flex-col items-center gap-10 self-stretch">
      <div className="flex w-full flex-col items-start gap-8 px-6 pt-5">
        <div className="flex h-[42px] items-center gap-8 self-stretch">
          {showPageTypeFilters && (
            <>
              <Dropdown.Root>
                <Dropdown.Trigger>
                  <Button
                    type="button"
                    className={cn(
                      'flex h-[42px] w-auto items-center justify-center gap-4 rounded-[32px] border border-gray-200 bg-white px-6 py-3 shadow-box-shadow hover:border-gray-400',
                      selectedPageTypeFilters.length > 0 &&
                        'min-w-[242px] max-w-[242px] bg-black-base hover:bg-gray-900',
                    )}
                  >
                    <span
                      className={cn(
                        'whitespace-nowrap font-semibold text-base text-black-base leading-[140%]',
                        selectedPageTypeFilters.length > 0 && 'text-white',
                      )}
                    >
                      {selectedPageTypeFilters.length > 0
                        ? selectedPageTypeFilters[0]?.name
                        : templatePagesT.Body.PageTypes.placeholder}
                    </span>

                    {selectedPageTypeFilters.length > 1 && (
                      <div className="flex w-[22px] items-center rounded-md bg-gray-800 px-1 py-[1px]">
                        <span className="text-center font-medium text-white text-xs leading-[150%]">
                          {`+${selectedPageTypeFilters.length - 1}`}
                        </span>
                      </div>
                    )}

                    <IconsDS.UpArrow
                      className={cn(
                        'rotate-180 stroke-gray-500',
                        selectedPageTypeFilters.length > 0 && 'stroke-gray-300',
                      )}
                    />
                  </Button>
                </Dropdown.Trigger>
                <Dropdown.Portal>
                  <Dropdown.Content
                    sideOffset={10}
                    align={'end'}
                    className="z-[200] min-w-[270px] gap-0 rounded-2xl p-0"
                  >
                    <ul className="flex w-full flex-col items-start rounded-2xl bg-white shadow-box-shadow">
                      {pageTypeFilters.map((filter) => (
                        <button
                          type="button"
                          key={filter.id}
                          onClick={() => templatePageFiltersActions.togglePageTypeFilter(filter)}
                          className="flex h-14 cursor-pointer items-center gap-6 self-stretch rounded-2xl bg-white px-5 py-4 transition-colors duration-300 ease-out hover:bg-gray-100"
                        >
                          <Checkbox
                            checked={selectedPageTypeFilters.some(
                              (selectedPageTypeFilter: { name: string }) =>
                                selectedPageTypeFilter.name === filter.name,
                            )}
                            checkboxClass="h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer"
                          />

                          <span className="flex w-full font-medium text-black-base text-sm leading-[150%]">
                            {filter.name}
                          </span>

                          <div className="py[2px] flex items-center rounded-md border border-gray-300 bg-white px-[6px] shadow-box-shadow">
                            <span className="text-center font-medium text-gray-700 text-xs leading-[150%]">
                              {pageFiltersData?.type.find((type) => type.key === filter.id)
                                ?.count || 0}
                            </span>
                          </div>
                        </button>
                      ))}
                    </ul>
                  </Dropdown.Content>
                </Dropdown.Portal>
              </Dropdown.Root>

              <span className="h-10 w-[1px] bg-gray-300" />
            </>
          )}

          <div className="flex flex-1 items-center gap-4">
            <div className="relative flex h-10 w-full max-w-[764px] items-center gap-4 rounded-[32px] border border-gray-300 bg-white px-4">
              <Input.Adornment className="flex h-6 w-6 items-center justify-center border-none bg-transparent">
                <IconsDS.Search width={24} height={24} className="shrink-0 stroke-black-base" />
              </Input.Adornment>

              <div className="flex w-full items-center gap-2">
                {allSelectedFilters.length > 0 &&
                  allSelectedFilters.map((filter) => (
                    <div
                      key={filter.id}
                      className="flex w-auto items-center gap-3 rounded-[32px] bg-gray-100 px-4"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectSearchBarFilters(filter)}
                        className="cursor-pointer"
                      >
                        <IconsDS.LetterX className="min-w-[6px] max-w-[6px] stroke-gray-500" />
                      </button>

                      <span className="whitespace-nowrap font-medium text-gray-500 text-sm leading-[150%]">
                        {filter.name}
                      </span>
                    </div>
                  ))}

                <Input.Field
                  onChange={handleSearchChange}
                  placeholder={
                    !allSelectedFilters.length ? templatePagesT.Body.Search.placeholder : ''
                  }
                  className="min-h-9 bg-none p-0 shadow-none outline-none ring-0 placeholder:font-semibold placeholder:text-[13px] placeholder:text-gray-500 placeholder:leading-[120%] focus-within:shadow-none hover:shadow-none"
                  value={searchedTerm}
                />
              </div>

              {isSearchedResultsDropdownOpen &&
                searchedTerm &&
                filteredSearchedResults.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsSearchedResultsDropdownOpen(false)}
                      className="fixed inset-0 z-40 bg-transparent"
                    />

                    <ul className="absolute top-full left-0 z-50 mt-4 flex max-h-60 w-full flex-col items-start overflow-y-scroll rounded-2xl bg-white shadow-box-shadow">
                      {filteredSearchedResults
                        .filter(
                          (filter) =>
                            !allSelectedFilters.some(
                              (selectedFilter) => selectedFilter.id === filter.id,
                            ),
                        )
                        .map((filter) => (
                          <button
                            type="button"
                            key={filter.id}
                            onClick={() => handleSelectSearchBarFilters(filter)}
                            className="flex h-14 cursor-pointer items-center justify-between gap-6 self-stretch rounded-2xl bg-white px-5 py-4 transition-colors duration-300 ease-out hover:bg-gray-100"
                          >
                            <span className="font-medium text-black-base text-sm leading-[150%]">
                              {highlightText(filter.name, searchedTerm)}
                            </span>

                            <div className="py[2px] flex items-center rounded-md border border-gray-300 bg-white px-[6px] shadow-box-shadow">
                              <span className="text-center font-medium text-gray-700 text-xs leading-[150%]">
                                {listAll?.data && countTemplatesV2(listAll.data, filter.name)}
                              </span>
                            </div>
                          </button>
                        ))}
                    </ul>
                  </>
                )}
            </div>

            <Dropdown.Root>
              <Dropdown.Trigger>
                <Button
                  type="button"
                  className={
                    'flex h-[42px] w-auto items-center justify-center gap-2 rounded-[32px] border border-gray-300 bg-white px-[14px] py-[10px] shadow-box-shadow'
                  }
                >
                  <Icons.OrderArrows width={20} height={20} className="stroke-black-base" />

                  <span className="font-semibold text-black-base text-sm leading-[120%]">
                    {templatePagesT.Body.Ordination.placeholder}
                  </span>

                  <IconsDS.UpArrow className="rotate-180 stroke-gray-500" />
                </Button>
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content
                  sideOffset={10}
                  align={'end'}
                  className="z-[200] min-w-[270px] gap-0 rounded-2xl p-0"
                >
                  <RadioGroup
                    optionClass="mb-0 gap-2 p-4 rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer"
                    itemsClass="items-center justify-center"
                    textClass="!text-sm !text-subtitle"
                    itens={orders}
                    value={selectedOrder}
                    onChange={(value: string | number) => setSelectedOrder(value as string)}
                    className="w-full gap-0"
                  />
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>
        </div>
      </div>

      <div className="w-full pb-5">
        <div className="pb-7">
          {isPendingListAll ? (
            <Skeleton.TemplatesCards
              repeat={26}
              className="h-[380px] w-full max-w-[300px] rounded-2xl"
            />
          ) : (
            <ul className="flex w-full flex-wrap gap-5">
              {showPageCreatorCard && <PageCreatorCard onNewPage={() => onSelectBlankPage()} />}

              {listAll?.data?.map((page) => (
                <TemplatePageCard
                  key={page.id}
                  category={page.category}
                  type={page.type}
                  title={page.name}
                  showPackImages={showPackImages}
                  images={[page.imageUrl, page.packImage]}
                  mainColor={page.hex}
                  onSelect={() => onSelect(page[onSelectKey as keyof typeof page] as string)}
                />
              ))}
            </ul>
          )}
        </div>

        <PaginationStates
          page={page}
          perPage={perPage}
          onChangePage={setPage}
          onChangePerPage={setPerPage}
          limitPages={listAll?.meta?.countPages || 0}
        />
      </div>
    </div>
  )
}
