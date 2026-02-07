import type { Meta, StoryFn, StoryObj } from '@storybook/react'
import { ContextualBox } from '..'

const meta: Meta<typeof ContextualBox> = {
  title: 'Components/ContextualBox',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<(typeof ContextualBox)['Assembled']> = {
  args: {
    subtitle: 'notas de atualização',
    title: 'O que há de novo no Clickmax?',
    cta: 'Ver atualizações',
    imagePath: 'https://placehold.co/200x200',
  },
  argTypes: {
    onCtaClick: {
      type: 'function',
      description: '`() => void`',
    },
  },
  render: (args) => (
    <div className="h-[300px] w-full bg-gray-50 p-6">
      <ContextualBox.Assembled {...args} />
    </div>
  ),
}

export const Subtitle: StoryFn = () => <ContextualBox.Subtitle>Subtitle</ContextualBox.Subtitle>

export const Title: StoryFn = () => <ContextualBox.Title>Title</ContextualBox.Title>

export default meta
