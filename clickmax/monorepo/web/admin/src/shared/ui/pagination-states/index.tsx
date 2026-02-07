import { useEffect } from 'react'
import { cn } from '@/shared/lib/classnames'
import { ArrowLeft } from '../icons'
import Select from './select'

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
    const pageNumbers: (number | string)[] = []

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

  const changePerPage = (v: string) => {
    onChangePage(1)
    onChangePerPage(Number.parseInt(v, 10))
  }

  return (
    <div className="mt-6 flex w-full items-center justify-between pl-6">
      <div className="flex w-full items-center gap-3">
        <p className="font-medium text-black-base">Quantidade de linhas na tabela</p>
        <div className="w-full max-w-[73px]">
          {/** biome-ignore lint/correctness/useUniqueElementIds: id */}
          <Select
            id="pagination"
            placeholder="10"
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
      <nav className="flex items-center gap-2" aria-label="Pagination">
        <button
          type="button"
          onClick={prev}
          disabled={page === 1}
          className="relative inline-flex cursor-pointer items-center rounded-l-md px-2 py-2"
        >
          <ArrowLeft className={page === 1 ? 'stroke-slate-300' : 'stroke-black-base'} />
        </button>
        {generatePageNumbers().map((pageNumber, index) => {
          return pageNumber === '...' ? (
            <span
              key={index}
              className="relative inline-flex items-center px-4 py-2 font-semibold text-gray-700 text-sm focus:outline-offset-0"
            >
              ...
            </span>
          ) : (
            <button
              type="button"
              key={index}
              onClick={() => onChangePage(pageNumber as number)}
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
          <ArrowLeft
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
