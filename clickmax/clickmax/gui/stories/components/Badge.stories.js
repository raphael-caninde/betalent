import { Badge } from '@clickmax/user/components/atoms'

export default {
  title: 'Components/Atoms/Badge',
  component: Badge,
  tags: ['autodocs'],
  argTypes: {
    colorScheme: {
      options: ['green', 'red'],
      description: 'Esquema de cor que deverá ser usada',
      table: {
        type: { summary: 'green ou blue' },
      },
      control: {
        type: 'select',
      },
    },
  },
  args: {
    children: 'Badge',
    colorScheme: 'green'
  }
}

export const Default = {}
