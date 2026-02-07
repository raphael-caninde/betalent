import { HoverCard } from '@clickmax/ui'

export default function TooltipIcon ({ children, title }) {
  return (
        <HoverCard.Root>
        <HoverCard.Trigger>
          {children}
        </HoverCard.Trigger>
        <HoverCard.Portal>
          <HoverCard.Content side='bottom' sideOffset={15} className='bg-black-base text-white rounded p-2 text-xs font-medium'>
                {title}
          </HoverCard.Content>
        </HoverCard.Portal>
      </HoverCard.Root>
  )
}
