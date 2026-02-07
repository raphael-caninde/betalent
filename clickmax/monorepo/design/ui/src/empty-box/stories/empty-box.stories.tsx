import type { Meta, StoryObj } from '@storybook/react'
import { Button } from '../../button'
import { EmptyBox } from '..'

const meta: Meta = {
  title: 'Components/EmptyBox',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const _Box: StoryObj<typeof EmptyBox.Box> = {
  args: {
    title: 'Crie sua primeira página',
    subtitle:
      'Utilize modelos de páginas exclusivas criadas por especialistas, ou construa uma página personalizada e única',
    button: <Button>Começar agora</Button>,
  },
  render: (args) => (
    <div className="w-full">
      <EmptyBox.Box {...args} />
    </div>
  ),
}

const cardDescriptions = [
  'Crie sem conhecimento técnico avançado.',
  'Modelos exclusivos para seu produto.',
  'Reduza o tempo com construção intuitiva.',
]

export const _Card: StoryObj<typeof EmptyBox.Card> = {
  args: {
    title: <span className="flex max-w-[270px]">Desenvolva páginas de alto impacto</span>,
    descriptions: cardDescriptions,
    badgeText: 'NOVIDADE',
  },
  render: (args) => (
    <div className="flex h-[240px] w-[600px] items-center justify-center bg-gray-base">
      <EmptyBox.Card {...args} />
    </div>
  ),
}

export default meta
