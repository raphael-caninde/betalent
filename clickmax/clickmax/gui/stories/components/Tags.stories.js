import { Tags } from '@clickmax/user/components/atoms'
import { useState } from 'react'

export default {
  title: 'Components/Atoms/Tags',
  component: Tags,
  tags: ['autodocs'],
  argTypes: {
    tags: {
      description: 'Lista de tags selecionadas',
      table: {
        type: { summary: 'Array<{ name:string; value:string }>' },
      },
    },
    setTags: {
      description: 'Dispatch para alterar a lista de tags selecionadas (setState do React)',
      type: { summary: '(currentState: { name: string; value: string }) => void', detail: 'React.Dispatch<React.SetStateAction<Array<{ name: string; value: string }>>>' },
    }
  }
}

export const Default = {
  render: (args) => {
    const [tags, setTags] = useState(
      [
        {
          name: 'Brasil',
          value: 'brasil',
        },
        {
          name: 'Angola',
          value: 'angola'
        },
        {
          name: 'Moçambique',
          value: 'moçambique'
        },
        {
          name: 'Cabo Verde',
          value: 'cabo verde'
        },
      ]
    )

    return (
      <div className='max-w-[350px]'>
        <Tags tags={tags} setTags={setTags} />
      </div>
    )
  }
}
