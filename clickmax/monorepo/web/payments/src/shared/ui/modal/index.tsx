'use client'

import { Dialog, Transition } from '@headlessui/react'
import type React from 'react'
import { Fragment } from 'react'

import { cn } from '@/shared/lib/classnames'

function Root({
  open,
  onOpenChange,
  children,
}: {
  open: boolean
  onOpenChange: () => void
  children: React.ReactNode
}) {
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

        {children}
      </Dialog>
    </Transition.Root>
  )
}

function Title({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <Dialog.Title
      as="h3"
      className={cn('font-medium text-base text-heading leading-6 md:text-xl', className)}
    >
      {children}
    </Dialog.Title>
  )
}

function Subtitle({
  children,
  className,
  containerClass,
}: {
  children: React.ReactNode
  className?: string
  containerClass?: string
}) {
  return (
    <div className={cn('mt-4', containerClass)}>
      <p className={cn('text-sm text-subtitle md:text-base', className)}>{children}</p>
    </div>
  )
}

function Body({ children, className }: { children: React.ReactNode; className?: string }) {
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
          <Dialog.Panel
            className={cn(
              'relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md sm:p-6',
              className,
            )}
          >
            {children}
          </Dialog.Panel>
        </Transition.Child>
      </div>
    </div>
  )
}

function Content({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('w-full', className)}>{children}</div>
}

function Footer({
  children,
  className,
  separator = true,
}: {
  children: React.ReactNode
  className?: string
  separator?: boolean
}) {
  return (
    <>
      {separator && (
        <div tabIndex={0} className="mt-6 mb-6 h-[1px] w-full bg-[#B7C2D2]" role="separator" />
      )}

      <div className={cn(className, 'gap-6 sm:mt-4 sm:flex sm:flex-row-reverse')}>{children}</div>
    </>
  )
}

const Modal = Object.assign(Root, { Title, Subtitle, Body, Content, Footer })

export default Modal
