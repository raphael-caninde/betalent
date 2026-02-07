'use client'
import { cn } from '@/utils/classnames'
import { Icons } from '..'

export default function Filters ({ filters, onClickTab, current }) {
  return (
    <div className="block">
      <nav className="flex space-x-6" aria-label="Filters">
        {filters.map((tab, index) => (
          <div
            key={index}
            onClick={() => onClickTab(tab.title)}
            className={cn(
              current === tab.title
                ? 'border-primary-max border text-primary-max'
                : 'text-heading border border-details-line hover:text-primary-max hover:border-primary-max',
              tab.isDisable && 'pointer-events-none text-details-outline border-details-line',
              'flex transition-colors rounded-md px-4 py-2 text-xs font-bold cursor-pointer',
            )}
          >
            {current === tab.title
              ? (
                <>
                  <Icons.CheckFilters width={16} height={17} className='stroke-primary-max mr-2' />
                  {tab.name}
                </>
                )
              : (
                <>
                  {tab.name}
                </>
                )
            }
          </div>
        ))}
      </nav>
    </div>
  )
}
