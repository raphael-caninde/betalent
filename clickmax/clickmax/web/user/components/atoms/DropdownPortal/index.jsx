'use client'

import ReactDOM from 'react-dom'
import {
  Popover as PopoverPrimitive,
  Transition as TransitionPrimitive,
} from '@headlessui/react'
import { Fragment, useRef, useState } from 'react'
import { Button, Icons } from '..'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'

export default function DropdownPortal ({ options, buttonClass, itemClass, controller, closeFunction, clearButtonFunction, confirmButtonFunction, children, ...props }) {
  const t = useTranslations('Components.DropdownPortal')

  const dropdownPortal = document.getElementById('dropdown-portal')

  const elementRef = useRef(null)

  const [coordTop, setCoordTop] = useState(0)
  const [coordLeft, setCoordLeft] = useState(0)

  const handleClick = () => {
    const element = elementRef.current
    const coord = element.getBoundingClientRect()

    setCoordTop(`${Math.round(coord.top + window.scrollY + 43)}px`)
    setCoordLeft(`${Math.round(coord.left + window.scrollX - 23)}px`)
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

  return (
    <div className="relative" >
      <PopoverPrimitive as="div" className="">
        {({ open }) => (
          <>
            <PopoverPrimitive.Button className={cn(buttonClass, 'flex w-full gap-2 items-center')} ref={elementRef} onClick={() => handleClick()} data-cy={props?.['data-cy']}>
              {children}
              <div className={cn('flex justify-center items-center w-6 h-6 rounded-3xl', controller && 'bg-primary-900')}>
                {controller
                  ? <Icons.ChevronDown width={10} height={5} className={cn('stroke-white')}/>
                  : <Icons.ChevronDown width={10} height={5} className={cn(open ? 'stroke-primary-900' : 'stroke-gray-400')}/>
                }
              </div>
            </PopoverPrimitive.Button>

            {ReactDOM.createPortal(
              <TransitionPrimitive
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
                afterLeave={() => handleClose()}
              >
                <PopoverPrimitive.Panel className={cn('transition z-50 ease-out duration-100 absolute w-[250px] max-w-[250px] px-4 py-3 rounded-[4px] origin-top-right bg-white border border-[#D7DDE6', itemClass)} style={{ left: `${coordLeft}`, top: `${coordTop}` }}>
                  <div className="w-full">
                    <div className="h-auto max-h-44 overflow-x-hidden overflow-y-auto w-full">
                      {options.map((item, value) => {
                        return (
                          <div key={value} className={cn('group text-heading flex-col w-full !justify-start gap-3 items-center font-normal rounded-md p-2 text-xs')}>
                          {item.component}
                        </div>
                        )
                      })}
                    </div>
                    <div className="flex justify-between border-t divide-gray-100 pt-4 gap-4">
                      <Button
                        className="btn-outlined"
                        onClick={() => onSubmitClear()}
                      >
                        {t('clean')}
                      </Button>
                      <Button onClick={() => onSubmit()} className="btn-primary">{t('apply')}</Button>
                    </div>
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
