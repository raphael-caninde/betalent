'use client'

import React, { Fragment } from 'react'

import { Dialog, Transition } from '@headlessui/react'
import { cn } from '@/utils/classnames'
import { Icons } from '@/components/atoms'

function Root ({ open, onOpenChange, children }) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-[9999999999]" onClose={onOpenChange}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-400"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-400"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-[#262e3dcc] backdrop-blur-[2px] transition-opacity" />
        </Transition.Child>

        {children}

      </Dialog>
    </Transition.Root>
  )
}

function Title ({ className, children }) {
  return (
    <Dialog.Title as="h3" className={cn('text-base text-primary-ultra md:text-xl font-semibold pb-12', className)}>
      {children}
    </Dialog.Title>
  )
}

function Subtitle ({ children, className, containerClass }) {
  return (
    <div className={cn(containerClass)}>
      <p className={cn('text-neutral-700 text-xl font-bold', className)}>
        {children}
      </p>
    </div>
  )
}

function Body ({ children, className }) {
  return (
    <div className="fixed inset-0 z-10">
      <div className="flex justify-end p-4 text-center items-start sm:p-0">
        <Transition.Child
          as={Fragment}
          enter="ease-in duration-300"
          enterFrom="translate-x-full"
          enterTo="translate-x-0"
          leave="ease-in duration-300"
          leaveFrom="translate-x-0"
          leaveTo="translate-x-full"
        >
          <Dialog.Panel className={cn('min-h-screen relative transform max-h-screen overflow-auto p-6 pb-9 bg-white text-left shadow-xl  sm:w-full sm:max-w-md', className)}>
            {children}
          </Dialog.Panel>
        </Transition.Child>
      </div>
    </div>
  )
}

function Close ({ onClick }) {
  return (
    <div className="absolute right-0 top-0 hidden pr-6 pt-6 sm:block">
      <button
        type="button"
        className="rounded-[4px] bg-white text-gray-400 hover:text-text-darker"
        onClick={() => onClick()}
      >
        <span className="sr-only">Close</span>
        <Icons.Close className="stroke-heading" />
      </button>
    </div>
  )
}

function Content ({ children, className }) {
  return (
    <div className={cn('w-full', className)}>
        {children}
    </div>
  )
}

const Drawer = Object.assign(Root, { Title, Subtitle, Body, Close, Content })

export default Drawer
