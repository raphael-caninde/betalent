import { HoverCard } from '@clickmax/ui'

import type { ReactNode } from 'react'

interface TooltipIconProps {
  children: ReactNode
  title: string
}

export default function TooltipIcon({ children, title }: TooltipIconProps) {
  return (
    <HoverCard.Root>
      <HoverCard.Trigger>{children}</HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          side="bottom"
          sideOffset={15}
          className="rounded bg-black-base p-2 font-medium text-white text-xs"
        >
          {title}
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  )
}
