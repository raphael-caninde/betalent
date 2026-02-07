import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react'
import { Fragment, useRef, useState } from 'react'
import ReactDOM from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import Icons from '../icons'

interface DropdownPortalProps {
  options: { component: React.ReactNode }[]
  contentClassName?: string
  buttonClass?: string
  itemClass?: string
  controller?: boolean
  closeFunction?: () => void
  clearButtonFunction?: () => void
  selectAllButtonFunction?: () => void
  disabledClearButton?: boolean
  disabledSelectAllButton?: boolean
  searchComponent?: React.ReactNode
  children: React.ReactNode
  'data-cy'?: string
  removeButtonStyle?: boolean
}

export default function DropdownPortal({
  options,
  contentClassName = '',
  buttonClass = '',
  itemClass = '',
  controller = false,
  closeFunction,
  clearButtonFunction,
  selectAllButtonFunction,
  disabledClearButton,
  disabledSelectAllButton,
  searchComponent,
  children,
  removeButtonStyle = false,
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
      !!closeFunction && closeFunction()
    }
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
              className={cn(
                removeButtonStyle === false &&
                  'w-auto rounded-full bg-gradient-to-b from-white/[72%] to-transparent p-px shadow-[0px_1px_1px_0px_rgba(0,_0,_0,_0.04),_0px_0px_0px_1px_rgba(0,_0,_0,_0.02)]',
                removeButtonStyle === true && 'flex w-full items-center gap-2 outline-none',
                buttonClass,
              )}
              ref={elementRef}
              onClick={handleClick}
              data-cy={props['data-cy']}
            >
              <div
                className={cn(
                  removeButtonStyle === false &&
                    'flex h-[40px] max-w-max items-center gap-2 rounded-full bg-[#FAFAFA] py-1.5 pr-3 pl-6',
                  removeButtonStyle === true && 'flex w-full items-center gap-2',
                )}
              >
                <div className="font-inter font-medium text-[#1F2123] text-xs">{children}</div>
                <div
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-3xl bg-transparent',
                    {
                      'bg-[#484D4B]': controller,
                    },
                  )}
                >
                  <Icons.ChevronDown
                    width={10}
                    height={5}
                    className={cn('stroke-[#1F2123]', {
                      'stroke-white': controller,
                    })}
                  />
                </div>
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
                    'absolute z-50 w-[250px] max-w-[250px] origin-top-right rounded-lg bg-[#FCFCFD] p-2 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-1px_rgba(60,68,77,0.04)] transition duration-100 ease-out',
                    itemClass,
                  )}
                  style={{ left: coordLeft, top: coordTop }}
                >
                  <div className="flex w-full flex-col">
                    {(!!selectAllButtonFunction || !!clearButtonFunction || !!searchComponent) && (
                      <>
                        <div className="flex flex-col gap-5 py-2">
                          {searchComponent && searchComponent}
                          <div className="flex items-center">
                            {!!selectAllButtonFunction && (
                              <button
                                disabled={disabledSelectAllButton}
                                type="button"
                                className="flex cursor-pointer p-2 text-[#03A0F0] disabled:cursor-not-allowed disabled:text-[#DEE0E2]"
                                onClick={selectAllButtonFunction}
                              >
                                <span className="font-inter font-medium text-[10px] leading-tight">
                                  {t.selectAll}
                                </span>
                              </button>
                            )}
                            {!!clearButtonFunction && (
                              <button
                                disabled={disabledClearButton}
                                type="button"
                                className="flex cursor-pointer p-2 text-[#03A0F0] disabled:cursor-not-allowed disabled:text-[#DEE0E2]"
                                onClick={clearButtonFunction}
                              >
                                <span className="font-inter font-medium text-[10px] leading-tight">
                                  {t.clean}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="h-px w-full bg-[#000]/[4%]" />
                      </>
                    )}
                    <div
                      className={cn(
                        'h-auto max-h-44 w-full overflow-y-auto overflow-x-hidden',
                        contentClassName,
                      )}
                    >
                      {options.map((item, index) => (
                        <div key={index} className={cn('group')}>
                          {item.component}
                        </div>
                      ))}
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
