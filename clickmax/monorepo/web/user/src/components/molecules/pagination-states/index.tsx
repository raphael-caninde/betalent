import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'
import Select from './Select'

interface PaginationStatesProps {
  limitPages: number
  page: number
  perPage: number
  onChangePage: (page: number) => void
  onChangePerPage: (perPage: number) => void
}

const PaginationStates: React.FC<PaginationStatesProps> = ({
  limitPages,
  page,
  perPage,
  onChangePage,
  onChangePerPage,
}) => {
  const { t: translations } = useTranslation()
  const t = translations('Components.Pagination', { returnObjects: true })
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
  }, [perPage, onChangePerPage])

  const changePerPage = (v: string) => {
    onChangePage(1)
    onChangePerPage(Number(v))
  }

  return (
    <div className="flex w-full flex-col items-center justify-between gap-4 sm:flex-row sm:gap-0">
      <div className="flex w-full items-center justify-between gap-3 sm:justify-start">
        <p className="font-inter font-medium text-[#363940] text-xs leading-tight sm:text-sm">
          {t.registers}
        </p>
        <div className="sm:w-full sm:max-w-[90px]">
          <Select
            id="perPageSelect"
            value={perPage.toString()}
            onChange={changePerPage}
            items={[
              { name: '10', value: '10' },
              { name: '50', value: '50' },
              { name: '100', value: '100' },
              { name: '1000', value: '1000' },
            ]}
          />
        </div>
      </div>
      <nav className="flex items-center gap-2" aria-label="Pagination">
        <button
          type="button"
          onClick={prev}
          disabled={page === 1}
          className="relative inline-flex cursor-pointer items-center rounded-l-md px-2 py-2"
        >
          <Icons.ArrowLeft className={page === 1 ? 'stroke-[#989EA4]' : 'stroke-[#1F2123]'} />
        </button>
        {generatePageNumbers().map((pageNumber) => {
          return pageNumber === '...' ? (
            <span
              key={pageNumber}
              className="relative inline-flex items-center px-4 py-2 font-semibold text-gray-700 text-sm focus:outline-offset-0"
            >
              ...
            </span>
          ) : (
            <button
              key={pageNumber}
              type="button"
              onClick={() => onChangePage(Number(pageNumber))}
              className={cn(
                'relative inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAFAFA] font-inter font-medium text-[#697077] text-sm leading-tight shadow-[0px_0px_0px_1px_rgba(0,0,0,0.02),_0px_1px_1px_0px_rgba(0,0,0,0.04)] outline outline-1 outline-white/[72%] outline-offset-[-1px]',
                {
                  'text-[#1F2123] [background:_linear-gradient(0deg,_rgba(0,_0,_0,_0.02)_0%,_rgba(0,_0,_0,_0.02)_100%),_radial-gradient(100%_100%_at_100%_100%,_rgba(212,_255,_0,_0.12)_0%,_rgba(212,_255,_0,_0.00)_100%),_radial-gradient(100%_100%_at_0%_0%,_rgba(0,_174,_255,_0.04)_0%,_rgba(0,_174,_255,_0.00)_100%)]':
                    pageNumber === page,
                },
              )}
            >
              {pageNumber}
            </button>
          )
        })}
        <button
          type="button"
          onClick={next}
          disabled={page === limitPages}
          className="relative inline-flex cursor-pointer items-center rounded-r-md px-2 py-2 text-gray-400"
        >
          <Icons.ArrowLeft
            className={cn('rotate-180 stroke-black-base', {
              'stroke-slate-300': page === limitPages,
            })}
          />
        </button>
      </nav>
    </div>
  )
}

export default PaginationStates
