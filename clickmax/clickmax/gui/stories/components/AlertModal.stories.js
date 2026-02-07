
import { useState } from 'react'
import { Button, Icons } from '@clickmax/user/components/atoms'
import { AlertModal } from '@clickmax/user/components/molecules'

export default {
  title: 'Components/Molecules/AlertModal',
  component: AlertModal,
  tags: ['autodocs'],
  argTypes: {
    title: {
      description: 'Texto ou elemento que servirá como título do modal',
      table: {
        type: { summary: 'string ou React.ReactNode' },
      },
    },
    description: {
      description: 'Texto ou elemento que servirá como descrição do modal',
      table: {
        type: { summary: 'string ou React.ReactNode' },
      },
    },
    colorScheme: {
      options: ['red', 'blue'],
      description: 'Esquema de cor que deverá ser usada',
      table: {
        type: { summary: 'red ou blue' },
      },
      control: {
        type: 'select',
      },
    },
    actionLabel: {
      description: 'CTA do botão de confirmação',
      table: {
        type: { summary: 'string' },
      },
    },
    icon: {
      description: 'Ícone que aparecerá ao lado do título',
      table: {
        type: { summary: 'React.ReactNode' },
      },
    },
    onOpenChange: {
      table: {
        category: 'Eventos',
        type: {
          summary: 'Function',

        }
      },
      description: 'Executado quando o modal fechar',
    },
    onConfirm: {
      table: {
        category: 'Eventos',
        type: {
          summary: 'Function',

        }
      },
      description: 'Executado quando o botão de confirmação for clicado',
    },
  },
  args: {
    title: 'Inativar cloaker',
    description: 'Você, realmente, deseja inativar este cloaker? Posteriormente, você poderá reativá-lo novamente.',
    colorScheme: 'red',
    actionLabel: 'Inativar',
  }
}

export const Default = {

  render: (args) => {
    const [open, setOpen] = useState(false)

    return (
      <div>
        <Button className="btn btn-primary" onClick={() => setOpen(true)}>Abrir</Button>
        <AlertModal {...args} open={open} onOpenChange={setOpen} icon={<Icons.Duplicate />} />
      </div>
    )
  }
}
