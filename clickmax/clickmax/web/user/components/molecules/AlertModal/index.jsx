'use client'

import React, { Fragment } from 'react'

// TODO: integrar com o componente Button

import { Dialog, Transition } from '@headlessui/react'
import { cn } from '@/utils/classnames'
import { Button, Icons } from '@/components/atoms'
import { ColorScheme } from '@/constants'

export default function AlertModal ({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  onConfirm,
  icon,
  colorScheme = ColorScheme.RED
}) {
  const className = {
    [ColorScheme.RED]: {
      iconForeground: 'bg-red-100',
      icon: <Icons.ExclamationTriangle className="stroke-red-600" />,
      confirmBackground: 'bg-red-600',
      confirmBackgroundHover: 'hover:bg-red-500',
    },
    [ColorScheme.BLUE]: {
      iconForeground: 'bg-indigo-100',
      icon: React.cloneElement(icon, { className: cn(icon.props.className, 'stroke-indigo-600'), ...icon.props }),
      confirmBackground: 'bg-indigo-600',
      confirmBackgroundHover: 'hover:bg-primary-max',
    }
  }

  const currentVariant = className[colorScheme]

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-30" onClose={onOpenChange}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-[#262e3dcc] backdrop-blur-[2px] transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md sm:p-6">
                <div className="absolute right-0 top-0 hidden pr-6 pt-6 sm:block">
                  <button
                    type="button"
                    className="rounded-[4px] bg-white text-gray-400 hover:text-text-darker focus:outline-none focus:ring-2 focus:ring-primary-max focus:ring-offset-2"
                    onClick={() => onOpenChange(false)}
                  >
                    <span className="sr-only">Close</span>
                    <Icons.Close className="stroke-heading" />
                  </button>
                </div>

                <div className="sm:flex sm:items-start">
                  <div className={cn('mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-[4px] sm:mx-0 sm:h-10 sm:w-10', currentVariant.iconForeground)}>
                    {currentVariant.icon}
                  </div>

                  <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                    <Dialog.Title as="h3" className={cn('text-base md:text-xl font-semibold leading-6 text-gray-900')}>
                      {title}
                    </Dialog.Title>

                    <div className="mt-2">
                      <p className={cn('text-sm md:text-base text-text-lighter')}>
                       {description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className='w-full h-[1px] bg-neutral-300 mt-8 mb-6' role="separator" />

                <div className="sm:mt-4 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className={cn(
                      'transition-colors inline-flex w-full justify-center rounded-[4px] px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto',
                      currentVariant.confirmBackground,
                      currentVariant.confirmBackgroundHover
                    )}
                    onClick={onConfirm}
                  >
                    {actionLabel}
                  </button>

                  <Button
                    type="button"
                    className="btn-outlined-primary"
                    onClick={() => onOpenChange(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  )
}
