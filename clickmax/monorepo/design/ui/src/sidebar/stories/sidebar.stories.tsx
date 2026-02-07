import type { Meta, StoryObj } from '@storybook/react'
import { Sidebar } from '../sidebar-standalone'

const meta: Meta<typeof Sidebar> = {
  title: 'Components/Sidebar',
  args: {
    children: 'Children',
    open: false,
  },
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Default: StoryObj<typeof Sidebar> = {
  render: (args) => (
    <div className="h-20">
      <Sidebar {...args} />
    </div>
  ),
}

export default meta
