import { Icons } from '@clickmax/user/components/atoms'
import { Alert } from '@clickmax/user/components/molecules'

export default {
  title: 'Components/Molecules/Alert',
  component: Alert,
  tags: ['autodocs'],
  argTypes: {
    title: {
      description: 'O título do alerta',
      type: 'string'
    },
    description: {
      description: 'A mensagem a ser exibido no alerta',
      type: 'string'
    },
    colorScheme: {
      options: ['orange', 'blue', 'green', 'darkBlue'],
      description: 'Esquema de cor que deverá ser usada',
      table: {
        type: { summary: 'orange | blue | green | darkBlue' },
      },
      control: {
        type: 'select',
      },
    },
    icon: {
      description: 'Ícone que aparecerá ao lado do título',
      table: {
        type: { summary: 'React.ReactNode' },
      },
    },
  },
}

export const All = {
  render: (args) => {
    return (
      <div className='flex flex-col gap-2'>
        <Alert
          colorScheme="orange"
          description="Houve um erro durante o processo de configuração. Reinicie o processo ou tente fazer a configuração de forma manual."
          icon={<Icons.ExclamationTriangle />}
          title="Setup de configuração automática fechada"
        />
        <Alert
          colorScheme="blue"
          description="Houve um erro durante o processo de configuração. Reinicie o processo ou tente fazer a configuração de forma manual."
          icon={<Icons.ExclamationTriangle />}
          title="Setup de configuração automática fechada"
        />
        <Alert
          colorScheme="darkBlue"
          description="Houve um erro durante o processo de configuração. Reinicie o processo ou tente fazer a configuração de forma manual."
          icon={<Icons.ExclamationTriangle />}
          title="Setup de configuração automática fechada"
        />
        <Alert
          colorScheme="green"
          description="Houve um erro durante o processo de configuração. Reinicie o processo ou tente fazer a configuração de forma manual."
          icon={<Icons.ExclamationTriangle />}
          title="Setup de configuração automática fechada"
        />
      </div>
    )
  }
}
