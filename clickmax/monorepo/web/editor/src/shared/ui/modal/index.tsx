import * as Dialog from '@radix-ui/react-dialog'
import React, { useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/classnames'
import { Delete } from '../icons'

export function ModalClose({ className }: { className?: string }) {
  return (
    <Dialog.Close asChild>
      <button className={className}>
        <Delete className="stroke-black-base" />
      </button>
    </Dialog.Close>
  )
}

interface ModalHeaderProps {
  title: React.ReactNode
  children?: React.ReactNode
  containerClassName?: string
}

export function ModalHeader({ title, children, containerClassName }: ModalHeaderProps) {
  return (
    <div className={cn('flex border-b border-b-gray-100', containerClassName)}>
      <div className="flex w-[88px] items-center justify-center bg-gray-base">
        <ModalClose />
      </div>

      <div className="flex flex-1 items-center justify-between p-6">
        <h2 className="line-clamp-3 font-extrabold text-[#000] text-xl">{title}</h2>

        {children}
      </div>
    </div>
  )
}

interface ModalBodyProps {
  children: React.ReactNode
  className?: string
}

export function ModalBody({ children, className }: ModalBodyProps) {
  return <div className={cn('px-6 py-8', className)}>{children}</div>
}

interface ModalContainerProps {
  className?: string
  children: React.ReactNode
}

export const ModalContainer = React.forwardRef<HTMLDivElement, ModalContainerProps>(
  ({ className = '', children }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'relative flex w-full flex-col overflow-hidden rounded-xl bg-white text-gray-900 opacity-100 shadow-xl',
          className,
        )}
      >
        {children}
      </div>
    )
  },
)

ModalContainer.displayName = 'ModalContent'

interface ModalBaseProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  contentClassName?: string
  useTranslation?: boolean
}
export function ModalBase({
  onClose,
  open,
  children,
  contentClassName,
  useTranslation = true,
}: ModalBaseProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [contentStyles, setContentStyles] = useState<React.CSSProperties>()

  useEffect(() => {
    if (!contentRef.current || useTranslation) return

    const content = contentRef.current

    function handleStyles() {
      const contentWidth = content.offsetWidth
      const contentHeight = content.offsetHeight

      const left = `${(window.innerWidth - contentWidth) / 2}px`
      const top = `${(window.innerHeight - contentHeight) / 2}px`

      setContentStyles({ left, top, transform: 'none' })
    }

    handleStyles()

    window.addEventListener('resize', handleStyles)

    const observer = new ResizeObserver(() => {
      handleStyles()
    })

    observer.observe(content)

    return () => {
      window.removeEventListener('resize', handleStyles)
      observer.disconnect()
    }
  }, [useTranslation])

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          onClose()
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black-base/50 transition-opacity" />

        <Dialog.Content
          className={cn(
            '-translate-x-1/2 -translate-y-1/2 fixed top-1/2 left-1/2 z-50 w-[90vw]',
            contentClassName,
          )}
          ref={contentRef}
          style={useTranslation ? undefined : contentStyles}
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
