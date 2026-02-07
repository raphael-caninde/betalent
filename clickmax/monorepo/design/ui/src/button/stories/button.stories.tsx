import type { Meta } from '@storybook/react'
import { Button as _Button } from '..'

const meta: Meta<typeof _Button> = {
  title: 'Components/Button',
  component: _Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    asChild: {
      description:
        'When this flag is true the `children` prop will receive a `React.JSX.Element` which will be rendered in place of the button and it will receive the receive the classes of the button to apply the tailwind styles',
    },
  },
}

export const Button = {
  args: {
    children: 'Button',
  },
}

export default meta
