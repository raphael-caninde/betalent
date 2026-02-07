'use client'

import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react'
import { Float } from '@headlessui-float/react'
import type { ReactNode } from 'react'
import { Fragment, useRef, useState } from 'react'
import { cn } from '../lib/classnames.js'

export interface PopoverPortalProps {
  options: ReactNode
  customPopoverClass?: string
  customBoxItemsClass?: string
  panelSide?: 'right' | 'left'
  handleClose?: () => void
  isOpenFunction?: () => void
  closeOnSelect?: boolean
  children: ReactNode
  'data-cy'?: string
}

export default function PopoverPortal({
  options,
  customPopoverClass,
  customBoxItemsClass,
  panelSide = 'left',
  handleClose,
  isOpenFunction,
  closeOnSelect = true,
  children,
  ...props
}: PopoverPortalProps) {
  const elementRef = useRef<HTMLButtonElement>(null)

  const [coordTop, setCoordTop] = useState(0)
  const [coordLeft, setCoordLeft] = useState(0)
  const [coordRight, _setCoordRight] = useState(0)

  const handleClick = () => {
    const element = elementRef.current

    if (element) {
      const coord = element.getBoundingClientRect()

      setCoordTop(Math.round(coord.top + window.scrollY + 43))
      setCoordLeft(Math.round(coord.right + window.scrollX - 23))
    }

    if (isOpenFunction) {
      isOpenFunction()
    }
  }

  return (
    <div className="relative">
      <Popover as="div">
        {() => (
          <Float placement="bottom-start" offset={2} arrow={1}>
            <PopoverButton
              type="button"
              className="flex w-full"
              ref={elementRef}
              onClick={handleClick}
              data-cy={props?.['data-cy']}
            >
              {children}
            </PopoverButton>

            <Transition
              as={Fragment}
              enter="transition ease-out duration-100"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
              afterLeave={() => {
                if (handleClose) {
                  handleClose()
                }
              }}
            >
              <PopoverPanel
                className={cn(
                  'z-50 w-[250px] max-w-[250px] origin-top-right rounded-[4px] bg-white shadow-dropdown transition duration-100 ease-out',
                  customPopoverClass,
                )}
                style={{
                  top: `${coordTop}`,
                  ...(panelSide === 'left' ? { left: `${coordLeft}` } : { right: coordRight }),
                }}
              >
                <Float.Arrow
                  className="absolute h-5 w-5 rotate-45 rounded-md border-[#F4F5F5] border-t border-l bg-white"
                  offset={-12}
                />
                <div
                  className={cn(
                    'relative z-20 flex h-auto max-h-44 w-full overflow-y-auto overflow-x-hidden',
                    customBoxItemsClass,
                  )}
                  onClick={() => closeOnSelect && elementRef.current?.click()}
                  onKeyDown={() => closeOnSelect && elementRef.current?.click()}
                >
                  {options}
                </div>
              </PopoverPanel>
            </Transition>
          </Float>
        )}
      </Popover>
    </div>
  )
}
