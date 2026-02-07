import * as PrimitiveTabs from '@radix-ui/react-tabs'
import { useEffect, useRef } from 'react'
import { cn } from '@/shared/lib/classnames'

function getSiblings(element: HTMLElement) {
  if (!element.parentNode) {
    return []
  }

  const allSiblings = Array.from(element.parentNode.children) as Array<HTMLElement>
  const currentIndex = allSiblings.indexOf(element)

  return allSiblings.slice(0, currentIndex)
}

function getBorderTranslation(parent: HTMLElement, borderId: string) {
  const target = parent.querySelector('[data-state="active"]') as HTMLElement
  const targetIndex = Number(target.getAttribute('data-index'))
  const targetWidth = target.offsetWidth

  const border = parent.querySelector(`.border-list-${borderId}`) as HTMLElement

  const siblings = getSiblings(target)
  const gap = 20

  const offset =
    targetIndex === 0
      ? 0
      : siblings.reduce((previous, current) => previous + current.offsetWidth + gap, 0)

  border.style.transform = `translate(${offset}px)`
  border.style.width = `${targetWidth}px`

  return targetIndex
}

export function Root({ children, ...props }: React.ComponentProps<(typeof PrimitiveTabs)['Root']>) {
  return <PrimitiveTabs.Root {...props}>{children}</PrimitiveTabs.Root>
}

interface ListProps extends React.ComponentProps<(typeof PrimitiveTabs)['List']> {
  selectedValue: string
  borderId: string
}

export function List({ children, className, selectedValue, borderId, ...props }: ListProps) {
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!listRef.current) return

    getBorderTranslation(listRef.current, borderId)
  }, [selectedValue, borderId])

  return (
    <PrimitiveTabs.List
      ref={listRef}
      {...props}
      className={cn('relative flex gap-5 border-gray-200 border-b px-5', className)}
    >
      {children}
      <div
        className={`border-list-${borderId} absolute bottom-0 h-[2px] w-[50px] bg-primary-600 transition-all duration-300`}
      />
    </PrimitiveTabs.List>
  )
}

interface TriggerProps extends React.ComponentProps<(typeof PrimitiveTabs)['Trigger']> {
  active: boolean
  index: number
}

export function Trigger({ children, active, index, className, ...props }: TriggerProps) {
  return (
    <PrimitiveTabs.Trigger
      {...props}
      className={cn(
        'border-transparent border-b-2 px-1 py-5 text-center font-extrabold text-black-base text-xs transition-colors duration-300',
        { 'text-primary-600': active },
        className,
      )}
      data-index={index}
    >
      {children}
    </PrimitiveTabs.Trigger>
  )
}

export function Content({
  children,
  ...props
}: React.ComponentProps<(typeof PrimitiveTabs)['Content']>) {
  return <PrimitiveTabs.Content {...props}>{children}</PrimitiveTabs.Content>
}
