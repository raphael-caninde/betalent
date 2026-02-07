// TODO: remover mdi

import {
  Disclosure,
  DisclosureContent,
  DisclosureProvider,
  useDisclosureStore,
} from '@ariakit/react'
import { mdiChevronDown } from '@mdi/js'
import Icon from '@mdi/react'
import { cn } from '@/shared/lib/classnames'
import { Delete } from '@/shared/ui/icons'

interface PropertyAccordionProps {
  defaultOpen?: boolean
  summary: string
  children: React.ReactNode
  hasValue: boolean
  onClear?: () => void
  contentClassName?: string
}

export function PropertyAccordion({
  children,
  summary,
  defaultOpen,
  hasValue,
  onClear,
  contentClassName = '',
}: PropertyAccordionProps) {
  const disclosure = useDisclosureStore()

  const open = disclosure.useState('open')

  return (
    <div className="relative">
      <DisclosureProvider defaultOpen={defaultOpen} store={disclosure}>
        <Disclosure className="top-0 z-10 block w-full">
          <div className="flex w-full items-center justify-between border-t border-t-gray-300 bg-gray-base px-5 py-6 transition-colors duration-500">
            <div className="flex items-center gap-2 font-extrabold text-black-base text-xs uppercase tracking-[0.4px]">
              <p>{summary}</p>
              {onClear && (
                <div
                  onClick={(event) => {
                    event.stopPropagation()
                    onClear?.()
                  }}
                >
                  <Delete width={20} height={20} />
                </div>
              )}
            </div>
            <div className="flex items-center gap-7">
              {hasValue && <div className="h-[11px] w-[11px] rounded-full bg-green-900" />}

              <Icon
                path={mdiChevronDown}
                className={cn('h-5 w-5 transition-transform duration-500', open && 'rotate-180')}
              />
            </div>
          </div>
        </Disclosure>

        <DisclosureContent className={cn('pt-5', contentClassName)}>{children}</DisclosureContent>
      </DisclosureProvider>
    </div>
  )
}
