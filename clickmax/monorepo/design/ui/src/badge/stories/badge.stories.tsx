import type { Meta } from '@storybook/react'
import { Badge } from '..'

const meta: Meta<typeof Badge> = {
  title: 'Components/Badge',
  component: Badge,
  args: {
    children: 'Children',
    colorScheme: 'green',
  },
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Default = {}

export default meta
