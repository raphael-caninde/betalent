'use client'

import React, { Fragment } from 'react'

import { Dialog, Transition } from '@headlessui/react'
import { cn } from '@/utils/classnames'
import { Icons } from '@/components/atoms'

function Root ({ open, onOpenChange, children }) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onOpenChange}>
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
        {children}
      </Dialog>
    </Transition.Root>
  )
}

function Title ({ className, children }) {
  return (
    <Dialog.Title as="h3" className={cn('text-base md:text-xl font-medium leading-6 text-heading', className)}>
      {children}
    </Dialog.Title>
  )
}

function Subtitle ({ children, className, containerClass }) {
  return (
    <div className={cn('mt-4', containerClass)}>
      <p className={cn('text-sm md:text-base text-subtitle', className)}>
        {children}
      </p>
    </div>
  )
}

function Body ({ children, className }) {
  return (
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
          <Dialog.Panel className={cn('relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md sm:p-6', className)}>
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

function Footer ({ children, className, separator = true }) {
  return (
    <>
      {separator && <div className='w-full h-[1px] bg-[#B7C2D2] mt-6 mb-6' role="separator" />}

      <div className={cn('sm:mt-4 sm:flex sm:flex-row-reverse gap-6', className)}>
        {children}
      </div>
    </>
  )
}

const Modal = Object.assign(Root, { Title, Subtitle, Body, Close, Content, Footer })

export default Modal
