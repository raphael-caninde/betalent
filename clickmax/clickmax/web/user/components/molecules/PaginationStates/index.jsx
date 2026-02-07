'use client'
import { useEffect } from 'react'
import { Icons, Typography } from '../../atoms'
import Select from './Select'
import { useTranslations } from 'next-intl'

const PaginationStates = ({ limitPages, page, perPage, onChangePage, onChangePerPage }) => {
  const t = useTranslations('Components.Pagination')

  const next = () => {
    if (page === limitPages) return
    onChangePage(page + 1)
  }

  const prev = () => {
    if (page === 1) return
    onChangePage(page - 1)
  }

  const generatePageNumbers = () => {
    const maxVisiblePages = 4
    const pageNumbers = []

    if (limitPages <= maxVisiblePages) {
      return Array.from({ length: limitPages }, (_, index) => index + 1)
    }

    const middlePage = Math.floor(maxVisiblePages / 2)
    let startPage = Math.max(page - middlePage, 1)
    const endPage = Math.min(startPage + maxVisiblePages - 1, limitPages)

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(endPage - maxVisiblePages + 1, 1)
    }

    if (startPage > 1) {
      pageNumbers.push(1)
      if (startPage > 2) {
        pageNumbers.push('...')
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i)
    }

    if (endPage < limitPages) {
      if (endPage < limitPages - 1) {
        pageNumbers.push('...')
      }
      pageNumbers.push(limitPages)
    }

    return pageNumbers
  }

  useEffect(() => {
    onChangePerPage(perPage)
  }, [page, perPage, onChangePerPage])

  const changePerPage = (v) => {
    onChangePage(1)
    onChangePerPage(v)
  }

  return (
    <div className="w-full flex justify-between items-center mt-6 pl-6">
      <div className="w-full flex items-center gap-3">
      <Typography.Subtitle className="text-black-base font-medium" size="base">
        {t('registers')}
        </Typography.Subtitle>
        <div className="w-full max-w-[90px]">
          <Select
            value={perPage}
            onChange={changePerPage}
            items={[
              { name: 10, value: 10 },
              { name: 50, value: 50 },
              { name: 100, value: 100 },
              { name: 1000, value: 1000 },
            ]}
          />
        </div>
      </div>
      <nav className="inline-flex -space-x-px" aria-label="Pagination">
        <button
          type='button'
          onClick={prev}
          disabled={page === 1}
          className="relative inline-flex items-center rounded-l-md px-2 py-2 cursor-pointer"
        >
          <Icons.ArrowLeft className={page === 1 ? 'stroke-slate-300' : 'stroke-black-base'} />
        </button>
        {generatePageNumbers().map((pageNumber, index) => {
          return (
            pageNumber === '...'
              ? (
            <span
              key={index}
              className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 focus:outline-offset-0"
            >
              ...
            </span>
                )
              : (
            <button
              key={index}
              type='button'
              onClick={() => onChangePage(pageNumber)}
              className={`relative inline-flex items-center px-4 py-2 text-sm font-medium ${
                pageNumber === page ? 'text-primary-800  bg-primary-100 rounded-lg' : 'text-gray-400'
              }`}
            >
              {pageNumber}
            </button>
                ))
        }
        )}
        <button
          type='button'
          onClick={next}
          disabled={page === limitPages}
          className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 cursor-pointer"
        >
          <Icons.ArrowLeft className={page === limitPages ? 'stroke-slate-300 rotate-180' : 'stroke-black-base rotate-180'} />
        </button>
      </nav>
    </div>
  )
}

export default PaginationStates
