import type React from 'react'

declare global {
  interface JustChildren {
    children: React.ReactNode
  }

  interface WindComponent extends JustChildren {
    className?: string
  }
}
