import type { Meta, StoryObj } from '@storybook/react'
import { StatisticsBox } from '..'

const meta: Meta = {
  title: 'Components/StatisticsBox',
  tags: ['autodocs'],
  args: {
    title: 'Title',
    rate: 3.5,
    subtitle: 'Subtitle',
    value: '500',
    badgeType: 'ascendent',
  },
}

export const Assembled: StoryObj<(typeof StatisticsBox)['Assembled']> = {
  render: (args) => (
    <div className="bg-gray-50 p-6">
      <StatisticsBox.Assembled {...args} />
    </div>
  ),
}

export default meta
