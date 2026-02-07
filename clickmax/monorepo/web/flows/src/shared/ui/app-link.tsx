import type { ButtonHTMLAttributes } from 'react'
import { forwardRef } from 'react'

export const AppLink = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { href: string }
>(({ href = '/', children, ...props }, ref) => {
  function handleClick() {
    if (typeof window !== 'undefined') {
      window.top?.postMessage({ event: 'cm-workflow-builder/redirect', redirect: href }, '*')
    }
  }

  return (
    <button type="button" ref={ref} onClick={handleClick} {...props}>
      {children}
    </button>
  )
})

AppLink.displayName = 'AppLink'
