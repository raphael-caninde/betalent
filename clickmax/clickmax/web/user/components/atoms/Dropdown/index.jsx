'use client'

import {
  Menu as MenuPrimitive,
  Transition as TransitionPrimitive,
} from '@headlessui/react'
import { Fragment } from 'react'
import { Icons } from '..'
import Link from 'next/link'
import { modalActions } from '@/store/ducks/modal'
import { cn } from '@/utils/classnames'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'

export default function Dropdown ({ options, iconClass, buttonClass, buttonChildren, itemClass, disableButton, ...props }) {
  return (
    <div className="relative">
      <MenuPrimitive as="div" className="">
        {disableButton
          ? (
          <div className={cn(buttonClass, 'opacity-50')}>
            {buttonChildren || <Icons.Dots className={cn(iconClass || 'stroke-[#363940]', 'cursor-not-allowed')} />}
          </div>
            )
          : (
          <MenuPrimitive.Button className={cn(buttonClass)} data-cy={props?.['data-cy']}>
            {buttonChildren || <Icons.Dots className={cn(iconClass || 'stroke-[#363940]')} />}
          </MenuPrimitive.Button>
            )}
        <TransitionPrimitive
          as={Fragment}
          enter="transition ease-out duration-100"
          enterFrom="transform opacity-0 scale-95"
          enterTo="transform opacity-100 scale-100"
          leave="transition ease-in duration-75"
          leaveFrom="transform opacity-100 scale-100"
          leaveTo="transform opacity-0 scale-95"
        >
          <MenuPrimitive.Items className={cn('transition z-10 ease-out duration-100 absolute right-[100%] -top-1 w-[195px] origin-top-right rounded-[4px] bg-white border border-[#CDD8E9', itemClass)}>
            <div className="px-2 py-1">
              {options.map((item, value) => {
                if (item.payload || item.onClick) {
                  return (
                    <div
                      key={value}
                      className={item.divide && 'border-t divide-gray-100'}
                    >
                      <MenuPrimitive.Item
                        key={value}
                        className={cn('hover:bg-gray-100', { '!cursor-not-allowed opacity-50': item.payload?.disabled })}
                      >
                        <span
                          onClick={(() => {
                            if (item.payload?.disabled) {
                              return
                            }

                            if (item.event_label) {
                              triggerGTagEvent('click', {
                                event_label: item.event_label,
                                event_category: item.event_category || 'engagement',
                              })
                            }

                            return item.onClick ? item.onClick : () => modalActions.open(item.payload)
                          })()}
                          className="group text-heading flex w-full !justify-start gap-3 items-center font-normal rounded-md px-1 py-2 text-xs cursor-pointer"
                        >
                          {item.icon}
                          {item.name}
                        </span>
                      </MenuPrimitive.Item>
                    </div>
                  )
                }

                return (
                  <MenuPrimitive.Item
                    key={value}
                    className=" hover:bg-gray-100"
                  >
                    <Link
                      href={item.link || `https://${item.external}`}
                      target={(item.external || item.blank) && '_blank'}
                      className="group text-heading flex gap-3 w-full items-center font-normal rounded-md px-1 py-2 text-xs"
                      onClick={() => {
                        triggerGTagEvent('click', {
                          event_label: item.event_label,
                          event_category: item.event_category || 'engagement',
                        })
                      }}
                    >
                      {item.icon}
                      {item.name}
                    </Link>
                  </MenuPrimitive.Item>
                )
              })}
            </div>
          </MenuPrimitive.Items>
        </TransitionPrimitive>
      </MenuPrimitive>
    </div>
  )
}
