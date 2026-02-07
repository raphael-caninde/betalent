import { Icons, Input } from '@clickmax/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { highlightText } from '@/utils/highlight-text'

type FilterItem = {
  id: string
  name: string
}
export interface SearchSelectProps {
  filters: FilterItem[]
  selectedSearchedFilters: FilterItem[]
  setSelectedSearchedFilters: React.Dispatch<React.SetStateAction<FilterItem[]>>
}

export default function SearchSelect({
  filters,
  selectedSearchedFilters,
  setSelectedSearchedFilters,
}: SearchSelectProps) {
  const { t: translations } = useTranslation()
  const t = translations('Components.SearchSelect', { returnObjects: true })

  const [searchedTerm, setSearchedTerm] = useState('')
  const [filteredSearchedResults, setFilteredSearchedResults] = useState<FilterItem[]>([])
  const [isSearchedResultsDropdownOpen, setIsSearchedResultsDropdownOpen] = useState(false)

  function handleSelectFilters(
    selectFiltersFunction: SearchSelectProps['setSelectedSearchedFilters'],
    filter: FilterItem,
  ) {
    selectFiltersFunction((prevFilters) =>
      prevFilters.some(({ id }) => id === filter.id)
        ? prevFilters.filter(({ id }) => id !== filter.id)
        : [...prevFilters, filter],
    )
  }

  function handleSelectSearchBarFilters(filter: FilterItem) {
    handleSelectFilters(setSelectedSearchedFilters, filter)

    setIsSearchedResultsDropdownOpen(false)
    setSearchedTerm('')
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const term = e.target.value
    setSearchedTerm(term)

    setIsSearchedResultsDropdownOpen(true)

    if (term) {
      const results = filters.filter((filter) =>
        filter.name.toLowerCase().includes(term.toLowerCase()),
      )

      setFilteredSearchedResults(results)
    } else {
      setFilteredSearchedResults([])
    }
  }

  return (
    <div
      className={cn(
        'relative flex h-auto min-h-[50px] w-full items-center gap-4 bg-transparent px-1',
        selectedSearchedFilters.length > 4 ? 'rounded-2xl' : 'rounded-[32px]',
      )}
    >
      <div className="flex w-full flex-wrap items-center gap-2 p-2">
        {selectedSearchedFilters.length > 0 &&
          selectedSearchedFilters.map((filter) => (
            <div
              key={filter.id}
              className="flex w-auto items-center gap-3 rounded-[32px] bg-gray-100 px-4 py-1 pb-2"
            >
              <Icons.LetterX
                onClick={() => handleSelectSearchBarFilters(filter)}
                width={10}
                height={10}
                className="cursor-pointer stroke-gray-500"
              />
              <span className="whitespace-nowrap font-medium text-gray-500 text-sm">
                {filter.name}
              </span>
            </div>
          ))}
        <Input.Field
          onChange={handleSearchChange}
          placeholder={t.placeholder}
          className="w-full min-w-full max-w-max px-2 py-0 ring-0 placeholder:font-semibold placeholder:text-[13px] placeholder:text-gray-500 placeholder:leading-[120%]"
          value={searchedTerm}
        />
      </div>
      {isSearchedResultsDropdownOpen && searchedTerm && filteredSearchedResults.length > 0 && (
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
                  !selectedSearchedFilters.some(
                    (selectedFilter) => selectedFilter.id === filter.id,
                  ),
              )
              .map((filter) => (
                <li
                  key={filter.id}
                  onKeyDown={() => handleSelectSearchBarFilters(filter)}
                  className="flex h-14 cursor-pointer items-center justify-between gap-6 self-stretch rounded-2xl bg-white px-5 py-4 transition-colors duration-300 ease-out hover:bg-gray-100"
                >
                  <span className="font-medium text-black-base text-sm leading-[150%]">
                    {highlightText(filter.name, searchedTerm)}
                  </span>
                </li>
              ))}
          </ul>
        </>
      )}
    </div>
  )
}
