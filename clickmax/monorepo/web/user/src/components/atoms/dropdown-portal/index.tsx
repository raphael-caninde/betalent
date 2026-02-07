import { Button } from '@clickmax/ui'
import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react'
import { Fragment, useRef, useState } from 'react'
import ReactDOM from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import Icons from '../icons'

interface DropdownPortalProps {
  options: { component: React.ReactNode }[]
  buttonClass?: string
  itemClass?: string
  controller?: boolean
  closeFunction: () => void
  clearButtonFunction: () => void
  confirmButtonFunction: () => void
  children: React.ReactNode
  'data-cy'?: string
}

export default function DropdownPortal({
  options,
  buttonClass = '',
  itemClass = '',
  controller = false,
  closeFunction,
  clearButtonFunction,
  confirmButtonFunction,
  children,
  ...props
}: DropdownPortalProps) {
  const { t: translations } = useTranslation()
  const t = translations('Components.DropdownPortal', { returnObjects: true })

  const dropdownPortal = document.getElementById('dropdown-portal')
  const elementRef = useRef<HTMLButtonElement>(null)

  const [coordTop, setCoordTop] = useState<string>('0')
  const [coordLeft, setCoordLeft] = useState<string>('0')

  const handleClick = () => {
    const element = elementRef.current
    if (element) {
      const coord = element.getBoundingClientRect()
      setCoordTop(`${Math.round(coord.top + window.scrollY + 40)}px`)
      setCoordLeft(`${Math.round(coord.left + window.scrollX - 40)}px`)
    }
  }

  const handleClose = () => {
    if (!controller) {
      closeFunction()
    }
  }

  const onSubmitClear = () => {
    closeFunction()
    clearButtonFunction()
    elementRef.current?.click()
  }

  const onSubmit = () => {
    confirmButtonFunction()
    elementRef.current?.click()
  }

  if (!dropdownPortal) {
    return null
  }

  return (
    <div className="relative">
      <Popover as="div" className="">
        {() => (
          <>
            <PopoverButton
              className={cn(buttonClass, 'flex w-full items-center gap-2 outline-none')}
              ref={elementRef}
              onClick={handleClick}
              data-cy={props['data-cy']}
            >
              {children}
              <div
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-3xl',
                  controller && 'bg-[#484D4B]',
                )}
              >
                {controller ? (
                  <Icons.ChevronDown width={10} height={5} className={cn('stroke-white')} />
                ) : (
                  <Icons.ChevronDown width={10} height={5} className="stroke-[#1F2123]" />
                )}
              </div>
            </PopoverButton>

            {ReactDOM.createPortal(
              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
                afterLeave={handleClose}
              >
                <PopoverPanel
                  className={cn(
                    'absolute z-50 min-w-[250px] rounded-2xl border border-[#D7DDE6] bg-white px-4 py-3 transition duration-100 ease-out',
                    itemClass,
                  )}
                  style={{ left: coordLeft, top: coordTop }}
                >
                  <div className="w-full">
                    <div className="h-auto max-h-44 w-full overflow-y-auto overflow-x-hidden">
                      {options.map((item, index) => (
                        <div
                          key={index}
                          className={cn(
                            'group !justify-start w-full flex-col items-center gap-3 rounded-md p-2 font-normal text-gray-900 text-xs',
                          )}
                        >
                          {item.component}
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between gap-4 divide-gray-100 border-t pt-4">
                      <Button variant="outlined" onClick={onSubmitClear}>
                        {t.clean}
                      </Button>
                      <Button onClick={onSubmit}>{t.apply}</Button>
                    </div>
                  </div>
                </PopoverPanel>
              </Transition>,
              dropdownPortal,
            )}
          </>
        )}
      </Popover>
    </div>
  )
}
