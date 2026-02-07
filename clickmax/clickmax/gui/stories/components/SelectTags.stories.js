import { SelectTags } from '@clickmax/user/components/molecules'

const optionsTags = [
  {
    name: 'Opção 1',
    value: 'Opção 1',
  },
  {
    name: 'Opção 2',
    value: 'Opção 2',
  },
  {
    name: 'Opção 3',
    value: 'Opção 3',
  },
  {
    name: 'Opção 4',
    value: 'Opção 4',
  },
]

export default {
  title: 'Components/Molecules/SelectTags',
  component: SelectTags,
  argTypes: {
    items: {
      description: 'Opções que aparecerão para o usuário selecionar',
      type: 'Array<{ name: string; value: string }>',
    },
    placeholder: {
      description: 'Placeholder do Select',
      type: 'string',
    },
    label: {
      description: 'O texto label do componente',
      type: 'string',
    },
  },
}

export const Default = {
  render: (args) => {
    const handleTagChange = (tags) => console.log(tags)
    return (
      <SelectTags
        placeholder="Texto do placeholder"
        label="Texto do label"
        items={optionsTags}
        onChange={handleTagChange}
      />
    )
  },
}
