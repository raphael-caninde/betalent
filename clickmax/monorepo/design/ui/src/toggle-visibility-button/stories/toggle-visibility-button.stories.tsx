import type { Meta } from '@storybook/react'
import { ToggleVisibilityButton } from '../toggle-visibility-button-standalone'

const meta: Meta<typeof ToggleVisibilityButton> = {
  title: 'Components/ToggleVisibilityButton',
  component: ToggleVisibilityButton,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Default = {}

export default meta
