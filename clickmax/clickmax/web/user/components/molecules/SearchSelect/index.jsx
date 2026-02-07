'use client'

import { cn } from '@/utils/classnames'
import { highlightText } from '@/utils/highlighttext'
import { Icons, Input } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

export default function SearchSelect ({ filters, selectedSearchedFilters, setSelectedSearchedFilters }) {
  const t = useTranslations('Components.SearchSelect')

  const [searchedTerm, setSearchedTerm] = useState()
  const [filteredSearchedResults, setFilteredSearchedResults] = useState([])
  const [isSearchedResultsDropdownOpen, setIsSearchedResultsDropdownOpen] = useState(false)

  function handleSelectFilters (selectFiltersFunction, filter) {
    selectFiltersFunction(prevFilters =>
      prevFilters.some(({ id }) => id === filter.id)
        ? prevFilters.filter(({ id }) => id !== filter.id)
        : [...prevFilters, filter]
    )
  }

  function handleSelectSearchBarFilters (filter) {
    handleSelectFilters(setSelectedSearchedFilters, filter)

    setIsSearchedResultsDropdownOpen(false)
    setSearchedTerm('')
  }

  function handleSearchChange (e) {
    const term = e.target.value
    setSearchedTerm(term)

    setIsSearchedResultsDropdownOpen(true)

    if (term) {
      const results = filters.filter(filter =>
        filter.name.toLowerCase().includes(term.toLowerCase())
      )

      setFilteredSearchedResults(results)
    } else {
      setFilteredSearchedResults([])
    }
  }

  return (
        <div className={cn('relative flex h-auto min-h-[50px] w-full px-1 items-center gap-4 border border-gray-300 bg-white', selectedSearchedFilters.length > 4 ? 'rounded-2xl' : 'rounded-[32px]')} >
            <div className="flex w-full flex-wrap items-center gap-2 p-2">
                {selectedSearchedFilters.length > 0 && selectedSearchedFilters.map(filter => (
                    <div
                        key={filter.id}
                        className='flex w-auto px-4 py-1 pb-2 items-center gap-3 rounded-[32px] bg-gray-100'
                    >
                        <Icons.LetterX onClick={() => handleSelectSearchBarFilters(filter)} width={10} height={10} className='stroke-gray-500 cursor-pointer' />
                        <span
                            className='text-gray-500 text-sm font-medium whitespace-nowrap'
                        >
                            {filter.name}
                        </span>
                    </div>
                ))}

                <Input.Field
                    onChange={handleSearchChange}
                    placeholder={!selectedSearchedFilters.length && t('placeholder')}
                    className="shadow-none w-full max-w-max ring-0 px-2 py-0 placeholder:text-gray-500 placeholder:text-[13px] placeholder:font-semibold placeholder:leading-[120%]"
                    value={searchedTerm}
                />
            </div>

            {isSearchedResultsDropdownOpen && searchedTerm && filteredSearchedResults.length > 0 && (
                <>
                    <div
                        onClick={() => setIsSearchedResultsDropdownOpen(false)}
                        className="fixed inset-0 z-40 bg-transparent"
                    />

                    <ul className='absolute top-full left-0 z-50 mt-4 flex w-full max-h-60 overflow-y-scroll flex-col items-start rounded-2xl bg-white shadow-box-shadow'>
                        {filteredSearchedResults
                          .filter(filter =>
                            !selectedSearchedFilters.some(selectedFilter => selectedFilter.id === filter.id)
                          )
                          .map(filter => (
                                <li
                                    key={filter.id}
                                    onClick={() => handleSelectSearchBarFilters(filter)}
                                    className='flex h-14 py-4 px-5 items-center justify-between gap-6 self-stretch rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer'
                                >
                                    <span
                                        className='text-black-base text-sm font-medium leading-[150%]'
                                    >
                                        {highlightText(filter.name, searchedTerm)}
                                    </span>
                                </li>
                          ))
                        }
                    </ul>
                </>
            )}
        </div>
  )
}
