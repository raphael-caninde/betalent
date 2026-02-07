import type React from 'react'
import ReactDOM from 'react-dom'

export interface PortalContainerProps {
  children: React.ReactNode
}
export type PortalContainerResult = React.FC<PortalContainerProps>

const elementsContainerMap = new WeakMap<HTMLElement, PortalContainerResult>()

export function getPortalContainer(element?: HTMLElement): PortalContainerResult {
  if (!element) {
    return () => null
  }

  const prevResult = elementsContainerMap.get(element)

  if (prevResult) {
    return prevResult
  }

  const result = function Container({ children }: PortalContainerProps) {
    return ReactDOM.createPortal(children, element)
  }

  elementsContainerMap.set(element, result)

  return result
}
