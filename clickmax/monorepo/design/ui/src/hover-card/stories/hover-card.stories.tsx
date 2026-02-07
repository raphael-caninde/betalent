import type { Meta, StoryObj } from '@storybook/react'
import { Button } from '../../button'
import { Icons } from '../../icons'
import { HoverCard } from '..'

const meta: Meta = {
  title: 'Components/HoverCard',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<typeof HoverCard> = {
  render: () => (
    <HoverCard.Root>
      <HoverCard.Trigger asChild>
        <Button className="flex h-[100px] w-[100px] max-w-[100px] cursor-pointer items-center justify-center rounded-full bg-primary-800 text-3xl text-white">
          C
        </Button>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content sideOffset={5}>
          <div className="flex w-full gap-6">
            <Icons.Share />
            <Icons.Duplicate />
            <Icons.Edit />
            <Icons.List />
            <Icons.File />
            <Icons.Inspect />
            <Icons.Settings />
            <Icons.Delete />
          </div>
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  ),
}

export default meta
