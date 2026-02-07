import React from 'react'
import { cn } from '@/utils/classnames'

function Generic ({ children, className, ...props }) {
  return (
    <div className={cn('animate-pulse', className)} {...props}>
      {children}
    </div>
  )
}

function Base ({ repeat = 1, className, ...props }) {
  const arrItems = Array(repeat).fill('')

  return (
  <>
    {arrItems.map((_, index) => (
      <div key={index} className={cn('bg-gray-200', className)} {...props} />
    ))}
  </>
  )
}

function Button ({ repeat, className, ...props }) {
  return (
    <Generic className="flex w-full">
      <Base repeat={repeat} className={cn(className)} {...props}></Base>
    </Generic>
  )
}

function ProjectCards ({ repeat, className, ...props }) {
  return (
    <Generic className="w-full gap-x-4 gap-y-10 items-grid">
      <Base repeat={repeat} className={cn(className)} {...props}></Base>
    </Generic>
  )
}

function Table ({ repeat, className, ...props }) {
  return (
    <Generic className="flex w-full">
      <Base repeat={repeat} className={cn(className)} {...props}></Base>
    </Generic>
  )
}

function Cards ({ repeat, className, columns, ...props }) {
  return (
    <Generic className={cn('cards-container-cols-3')}>
      <Base repeat={repeat} className={cn(className)} {...props}></Base>
    </Generic>
  )
}

function WebhooksCards ({ repeat, className, columns, ...props }) {
  return (
    <Generic className={cn('cards-container-cols-5')}>
      <Base repeat={repeat} className={cn(className)} {...props}></Base>
    </Generic>
  )
}

function Filters ({ repeat, children, className, ...props }) {
  return (
    <Generic className="flex w-full space-x-6">
      <Base repeat={repeat} className={cn(className)} {...props}></Base>
    </Generic>
  )
}

function TemplatesCards ({ repeat, children, className, ...props }) {
  return (
    <Generic className="w-full flex flex-wrap gap-6">
      <Base repeat={repeat} className={cn(className)} {...props}></Base>
    </Generic>
  )
}

function IntegrationCards ({ repeat, children, className, ...props }) {
  return (
    <Generic className="w-full flex flex-wrap gap-[24px]">
      <Base repeat={repeat} className={cn(className)} {...props}></Base>
    </Generic>
  )
}

function DomainsIndex ({ repeat, children, className, ...props }) {
  return (
    <>
      <Generic className="w-full flex flex-wrap max-w-[241px]">
        <Base repeat={repeat} className={cn(className)} {...props}></Base>
      </Generic>
      <Generic className="w-full flex flex-wrap max-w-[822px] gap-[32px]">
        <Base repeat={repeat} className={cn('w-full h-72 rounded-[4px]')} {...props}></Base>
      </Generic>
    </>
  )
}

export default { Generic, Button, ProjectCards, Cards, Table, Filters, TemplatesCards, IntegrationCards, WebhooksCards, DomainsIndex }
