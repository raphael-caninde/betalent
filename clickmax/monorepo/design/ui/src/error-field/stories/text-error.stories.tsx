import type { Meta } from '@storybook/react'
import { ErrorField } from '../error-field-standalone'

const meta: Meta<typeof ErrorField> = {
  title: 'Components/TextError',
  component: ErrorField,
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
