'use client'

import ReactDOM from 'react-dom'
import {
  Popover as PopoverPrimitive,
  Transition as TransitionPrimitive,
} from '@headlessui/react'
import { Fragment, useRef, useState } from 'react'
import { cn } from '@/utils/classnames'

export default function PopoverPortal ({
  options,
  customPopoverClass,
  customBoxItemsClass,
  handleClose,
  isOpenFunction,
  closeAfterClick = true,
  toggleArrowIconState,
  children,
  ...props
}) {
  const dropdownPortal = document.getElementById('dropdown-portal')

  const elementRef = useRef(null)

  const [coordTop, setCoordTop] = useState(0)
  const [coordLeft, setCoordLeft] = useState(0)

  const handleClick = () => {
    const element = elementRef.current
    const coord = element.getBoundingClientRect()

    setCoordTop(`${Math.round(coord.top + window.scrollY + 43)}px`)
    setCoordLeft(`${Math.round(coord.left + window.scrollX - 23)}px`)

    if (toggleArrowIconState) {
      toggleArrowIconState()
    }

    if (isOpenFunction) {
      isOpenFunction()
    }
  }

  return (
    <div className="relative">
      <PopoverPrimitive as="div">
        {({ open }) => (
          <>
            <PopoverPrimitive.Button type='button' className='flex w-full' ref={elementRef} onClick={() => handleClick()} data-cy={props?.['data-cy']}>
              {children}
            </PopoverPrimitive.Button>

            {dropdownPortal && ReactDOM.createPortal(
              <TransitionPrimitive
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

                  toggleArrowIconState()
                }}
              >
                <PopoverPrimitive.Panel className={cn('transition z-50 ease-out duration-100 absolute w-[250px] max-w-[250px] rounded-[4px] origin-top-right bg-white border border-[#D7DDE6]', customPopoverClass)} style={{ left: `${coordLeft}`, top: `${coordTop}` }}>
                  <div
                    className={cn('h-auto flex max-h-44 overflow-x-hidden overflow-y-auto w-full', customBoxItemsClass)}
                    onClick={() => closeAfterClick && elementRef.current?.click()}
                  >
                    {options}
                  </div>
                </PopoverPrimitive.Panel>
              </TransitionPrimitive>
              , dropdownPortal)
            }
          </>
        )}
      </PopoverPrimitive>
    </div>
  )
}
