import type { Meta, StoryObj } from '@storybook/react'
import * as Icons from '../../icons/icons-standalone'
import { BadgeIcon as _BadgeIcon } from '..'

const meta: Meta<typeof _BadgeIcon> = {
  title: 'Components/BadgeIcon',
  component: _BadgeIcon,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {},
}

export const BadgeIcon: StoryObj<typeof _BadgeIcon> = {
  args: {},
  render: (args) => (
    <_BadgeIcon {...args}>
      <Icons.MessageQuestionCheckmark />
    </_BadgeIcon>
  ),
}

export default meta
