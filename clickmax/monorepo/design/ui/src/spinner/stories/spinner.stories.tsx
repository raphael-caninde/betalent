import type { Meta, StoryObj } from '@storybook/react'
import { Spinner } from '..'

const meta: Meta = {
  title: 'Components/Spinner',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<typeof Spinner> = {
  render: () => <Spinner />,
}

export default meta
