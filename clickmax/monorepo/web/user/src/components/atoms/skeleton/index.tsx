import type React from 'react'
import { cn } from '@/shared/lib/classnames'

interface GenericProps {
  children?: React.ReactNode
  className?: string
}

function Generic({ children, className, ...props }: GenericProps) {
  return (
    <div className={cn('animate-pulse', className)} {...props}>
      {children}
    </div>
  )
}

interface BaseProps {
  repeat?: number
  className?: string
}

function Base({ repeat = 1, className, ...props }: BaseProps) {
  const arrItems = Array(repeat).fill('')

  return (
    <>
      {arrItems.map((_, index) => (
        <div key={index} className={cn('bg-gray-200', className)} {...props} />
      ))}
    </>
  )
}

interface ButtonProps {
  repeat?: number
  className?: string
}

function Button({ repeat, className, ...props }: ButtonProps) {
  return (
    <Generic className="flex w-full">
      <Base repeat={repeat} className={cn(className)} {...props} />
    </Generic>
  )
}

interface ProjectCardsProps {
  repeat?: number
  className?: string
}

function ProjectCards({ repeat, className, ...props }: ProjectCardsProps) {
  return (
    <Generic className="items-grid w-full gap-x-4 gap-y-10">
      <Base repeat={repeat} className={cn(className)} {...props} />
    </Generic>
  )
}

interface TableProps {
  repeat?: number
  className?: string
}

function Table({ repeat, className, ...props }: TableProps) {
  return (
    <Generic className="flex w-full">
      <Base repeat={repeat} className={cn(className)} {...props} />
    </Generic>
  )
}

interface CardsProps {
  repeat?: number
  className?: string
  columns?: number
}

function Cards({ repeat, className, columns, ...props }: CardsProps) {
  return (
    <Generic className={cn('cards-container-cols-3')}>
      <Base repeat={repeat} className={cn(className)} {...props} />
    </Generic>
  )
}

interface WebhooksCardsPros {
  repeat?: number
  className?: string
  columns?: number
}

function WebhooksCards({ repeat, className, columns, ...props }: WebhooksCardsPros) {
  return (
    <Generic className={cn('cards-container-cols-5')}>
      <Base repeat={repeat} className={cn(className)} {...props} />
    </Generic>
  )
}

interface FiltersProps {
  repeat?: number
  className?: string
  children?: React.ReactNode
}

function Filters({ repeat, children, className, ...props }: FiltersProps) {
  return (
    <Generic className="flex w-full space-x-6">
      <Base repeat={repeat} className={cn(className)} {...props} />
    </Generic>
  )
}

interface TemplatesCardsProps {
  repeat?: number
  className?: string
  children?: React.ReactNode
}

function TemplatesCards({ repeat, children, className, ...props }: TemplatesCardsProps) {
  return (
    <Generic className="flex w-full flex-wrap gap-6">
      <Base repeat={repeat} className={cn(className)} {...props} />
    </Generic>
  )
}

interface IntegrationCardsProps {
  repeat?: number
  className?: string
  children?: React.ReactNode
}

function IntegrationCards({ repeat, children, className, ...props }: IntegrationCardsProps) {
  return (
    <Generic className="flex w-full flex-wrap gap-[24px]">
      <Base repeat={repeat} className={cn(className)} {...props} />
    </Generic>
  )
}

interface DomainsIndexProps {
  repeat?: number
  className?: string
  children?: React.ReactNode
}

function DomainsIndex({ repeat, children, className, ...props }: DomainsIndexProps) {
  return (
    <>
      <Generic className="flex w-full max-w-[241px] flex-wrap">
        <Base repeat={repeat} className={cn(className)} {...props} />
      </Generic>
      <Generic className="flex w-full max-w-[822px] flex-wrap gap-[32px]">
        <Base repeat={repeat} className={cn('h-72 w-full rounded-[4px]')} {...props} />
      </Generic>
    </>
  )
}

export default {
  Base,
  Generic,
  Button,
  ProjectCards,
  Cards,
  Table,
  Filters,
  TemplatesCards,
  IntegrationCards,
  WebhooksCards,
  DomainsIndex,
}
