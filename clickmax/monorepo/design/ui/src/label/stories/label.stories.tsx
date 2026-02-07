import type { Meta } from '@storybook/react'
import { Label } from '../label-standalone'

const meta: Meta<typeof Label> = {
  title: 'Components/Label',
  component: Label,
  args: {
    children: 'Children',
  },
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Default = {}

export default meta
