import Link from 'next/link'
import { cn } from '@/utils/classnames'

const className = {
  gray: {
    default: 'text-subtitle hover:text-heading',
    active: 'text-text-heading'
  },
  main: {
    default: 'text-text-lighter hover:text-main-400',
    active: 'text-main-400'
  }
}

export default function NewBreadcrumb ({ pages, colorScheme, space = 'space-x-[6px]', gap = 'gap-[6px]' }) {
  const currentVariant = className[colorScheme] || className.gray

  return (
    <nav className="flex" aria-label="Breadcrumb">
      <ol role="list" className={cn('flex items-center', space)}>
        {pages.map((page, index) => (
          <li key={page.name}>
            <div className={cn('flex items-center', gap)}>
              {index !== 0 && <p className='text-subtitle text-sm'>/</p>}
              <Link
                onClick={page.current ? e => e.preventDefault() : undefined}
                href={page.href}
                className={cn('transition-colors text-sm font-medium', page.current ? currentVariant.active : currentVariant.default)}
                aria-current={page.current ? 'page' : undefined}
              >
                {page.name}
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </nav>
  )
}
