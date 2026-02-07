import { Dropdown, Icons } from '@clickmax/user/components/atoms'

const options = [
  {
    icon: <Icons.Settings className="stroke-text-darker" />,
    name: 'Definições',
    link: '',
  },
]

export default {
  title: 'Components/Atoms/Dropdown',
  component: Dropdown,
  argTypes: {
    items: {
      description: 'Opções que aparecerão para o usuário selecionar',
      table: {
        type: {
          summary:
            'Array<{ icon: React.ReacNode; name: string; link?: string }>',
        },
      },
    },
  },
}

export const Default = {
  render: (args) => {
    return (
      <div className="w-full flex justify-center">
        <Dropdown options={options} />
      </div>
    )
  },
}
