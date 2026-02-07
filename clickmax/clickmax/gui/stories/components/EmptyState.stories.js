import { Button, Icons } from '@clickmax/user/components/atoms'
import { EmptyState } from '@clickmax/user/components/molecules'

export default {
  title: 'Components/Molecules/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
}

export const Default = {
  render: (args) => (
    <EmptyState
      icon={<Icons.Funnel />}
      title={'Title'}
      subtitle={'Subtitle'}
      action={<Button><Icons.Plus className="w-3 h-3" />Action</Button>}
      secondary={<Button>Secondary</Button>}
    />
  )
}

export const WithoutSecondary = {
  render: (args) => (
    <EmptyState
      icon={<Icons.Funnel />}
      title={'Title'}
      subtitle={'Subtitle'}
      action={<Button><Icons.Plus className="w-3 h-3" />Action</Button>}
    />
  )
}
