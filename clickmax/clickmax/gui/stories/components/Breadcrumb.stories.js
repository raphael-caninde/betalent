import { Breadcrumb } from '@clickmax/user/components/atoms'

export default {
  title: 'Components/Atoms/Breadcrumb',
  component: Breadcrumb,
  tags: ['autodocs'],
  argTypes: {
    pages: {
      description: 'Links que deverão ser exibidos para a navegação',
      type: { summary: 'Array<{ name: string, href: string, current: boolean }>' }
    },
  },
  args: {
    pages: [
      { name: 'Projects', href: '#', current: false },
      { name: 'Project Nero', href: '#', current: true },
    ]
  }
}

export const Default = {}
