import Link from 'next/link'
import { Icons } from '..'
import { cn } from '@/utils/classnames'

const className = {
  gray: {
    default: 'text-gray-500 hover:text-gray-700',
    active: 'text-gray-700'
  },
  main: {
    default: 'text-text-lighter hover:text-main-400',
    active: 'text-main-400'
  }
}

export default function Breadcrumb ({ pages, colorScheme, space = 'space-x-4', gap = 'gap-4' }) {
  const currentVariant = className[colorScheme] || className.gray

  return (
    <nav className="flex" aria-label="Breadcrumb">
      <ol role="list" className={cn('flex items-center', space)}>
        {pages.map((page, index) => (
          <li key={page.name}>
            <div className={cn('flex items-center', gap)}>
              {index !== 0 && <Icons.ChevronRight className="flex-shrink-0 stroke-gray-400" aria-hidden="true" />}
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
