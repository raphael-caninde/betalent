import { Badge } from '@clickmax/user/components/atoms'
import { Table } from '@clickmax/user/components/molecules'

const people = [
  { name: 'User 1', title: 'Front-end Developer', email: 'user1@example.com', role: 'Member', status: 'active' },
  { name: 'User 2', title: 'Back-end Developer', email: 'user2@example.com', role: 'Member', status: 'inactive' },
]

export default {
  title: 'Components/Molecules/Table',
  component: Table,
  tags: ['autodocs'],
  argTypes: {
    columns: {
      description: 'As colunas da tabela',
      type: { summary: 'Array<{ column: React.ReacNode, className?: string }>', detail: 'className pode ser usado para customizar o TH específico' }
    },
    rows: {
      description: 'As linhas da tabela',
      type: { summary: 'Array<Array<{ item: React.ReacNode, className?: string }>', detail: 'className pode ser usado para customizar o TD específico' }
    }
  },
  args: {
    columns: [{ column: 'Name' }, { column: 'Title' }, { column: 'Email' }, { column: 'Role' }, { column: 'Status' }],
    rows: people.map((data) => Object.values(data).map((item, index) => {
      if (item === 'active') {
        return { item: <Badge colorScheme='green' key={`badge-${index}`}>Active</Badge> }
      }

      if (item === 'inactive') {
        return { item: <Badge colorScheme='red' key={`badge-${index}`}>Inactive</Badge> }
      }

      return { item }
    }))
  },
}

export const FullTable = {
  render: (args) => {
    return (
      <Table>
        <Table.Head columns={args.columns} />
        <Table.Body rows={args.rows} />
      </Table>
    )
  }
}

export const Head = {
  render: (args) => {
    return (
        <Table.Head columns={args.columns} />
    )
  }
}

export const Body = {
  render: (args) => {
    return (
      <Table.Body rows={args.rows} />
    )
  }
}
