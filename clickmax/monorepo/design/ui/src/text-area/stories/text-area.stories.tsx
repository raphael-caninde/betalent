import type { Meta, StoryObj } from '@storybook/react'
import { TextArea } from '../text-area-standalone'

const meta: Meta = {
  title: 'Components/TextArea',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    colorScheme: {
      control: {
        type: 'select',
        options: ['primary'],
      },
    },
    size: {
      control: {
        type: 'select',
        options: ['small', 'medium'],
      },
    },
  },
}

export const Field: StoryObj<typeof TextArea> = {
  args: {
    placeholder: 'Digite aqui...',
    disabled: false,
    error: false,
    textError: '',
    size: 'medium',
    colorScheme: 'primary',
    maxLength: 252,
  },
  render: (args) => (
    <div className="h-[200px] w-full min-w-[500px]">
      <TextArea {...args} />
    </div>
  ),
}

export default meta
