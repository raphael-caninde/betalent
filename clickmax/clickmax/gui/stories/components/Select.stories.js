import { Select } from '@clickmax/user/components/atoms'
import { useState } from 'react'

const items = [
  { name: 'Apple', value: 'Apple' },
  { name: 'Banana', value: 'Banana' },
  { name: 'Blueberry', value: 'Blueberry' },
  { name: 'Grapes', value: 'Grapes' },
  { name: 'Pineapple', value: 'Pineapple' },
]

export default {
  title: 'Components/Atoms/Select',
  component: Select,
  tags: ['autodocs'],
  argTypes: {
    placeholder: {
      description: 'Texto que aparecerá quando nenhum enquanto nenhum valor for selecionado',
      table: {
        type: { summary: 'string' },
      },
    },
    items: {
      description: 'Itens que aparecerão para o usuário selecionar',
      table: {
        type: { summary: 'Array<{ name: string; value: string }>' },
      },
    },
    value: {
      description: 'Valor selecionado atualmente',
      table: {
        type: { summary: 'string | undefined' }
      }
    },
    onChange: {
      description: 'Função que será disparada quando valor do input alterar',
      table: {
        category: 'Eventos',
        type: {
          summary: '(value: string) => void',
        }
      },
    }
  }

}

export const Default = {
  render: () => {
    const [selectedValue, setSelectedValue] = useState()

    return (
      <div style={{ maxWidth: '240px' }}>
        <Select placeholder="Select a fruit" items={items} value={selectedValue} onChange={(value) => setSelectedValue(value)} />
      </div>
    )
  }
}
