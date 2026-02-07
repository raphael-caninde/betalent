import { Card } from '@clickmax/user/components/molecules'

export default {
  title: 'Components/Molecules/Card',
  component: Card,
  tags: ['autodocs'],
  argTypes: {
    title: {
      description: 'O título do card',
      type: 'string'
    },
    value: {
      description: 'O valor a ser exibido no card',
      type: 'string'
    }
  },
  args: {
    title: 'Vendas',
    value: '355'
  }
}

export const Default = {
}

export const List = {
  render: (args) => {
    return (
      <div className='cards-container-cols-3'>
        <Card title="Páginas" value="35" />
        <Card title="Page views" value="38.169" />
        <Card title="Vendas" value="355" />
      </div>
    )
  }
}
