import type { Meta } from '@storybook/react'
import { StatisticsBadge } from '../statistics-badge-standalone'

const meta: Meta<typeof StatisticsBadge> = {
  title: 'Components/StatisticsBadge',
  component: StatisticsBadge,
  args: {
    rate: 5.121234,
    type: 'ascendent',
  },
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Default = {}

export default meta
