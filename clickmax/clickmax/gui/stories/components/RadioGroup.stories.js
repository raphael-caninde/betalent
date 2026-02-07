import { RadioGroup } from '@clickmax/user/components/molecules'
import { useState } from 'react'

const optionsButton = [
  {
    id: 1,
    title: 'Opção 1',
    subtitle: 'Descrição da opção 1',
  },
  {
    id: 2,
    title: 'Opção 2',
    subtitle: 'Descrição da opção 2',
  },
]

export default {
  title: 'Components/Molecules/RadioGroup',
  component: RadioGroup,
  argTypes: {
    itens: {
      description: 'Opções que aparecerão para o usuário selecionar',
      type: 'Array<{ id: number; title: string; subtitle: string }>',
    },
    value: {
      description: 'ID selecionado atualmente',
      type: 'number'
    },
    onChange: {
      description: 'Função que será disparada quando o RadioGroup mudar o id selecionado',
      category: 'Eventos',
      type: '(e: number) => void'
    }
  },
}

export const Default = {
  render: (args) => {
    const [group, setGroup] = useState(false)

    return (
      <RadioGroup itens={optionsButton} value={group} onChange={setGroup} />
    )
  },
}
