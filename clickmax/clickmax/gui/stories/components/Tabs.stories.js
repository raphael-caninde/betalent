import { Filters } from '@clickmax/user/components/atoms'

const tabs = [
  { name: 'My Account', href: '#', current: false },
  { name: 'Company', href: '#', current: false },
  { name: 'Team Members', href: '#', current: true },
  { name: 'Billing', href: '#', current: false },
]

export default {
  title: 'Components/Atoms/Filters',
  component: Filters,
  tags: ['autodocs'],
  argTypes: {
    tabs: {
      description: 'Links que deverão ser exibidos para a navegação',
      type: { summary: 'Array<{ name: string, href: string, current: boolean }>' }
    },
  },
  args: {
    tabs,
  }
}

export const Default = {}
