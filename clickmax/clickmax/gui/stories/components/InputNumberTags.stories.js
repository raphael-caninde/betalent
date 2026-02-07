import { InputNumberTags } from '@clickmax/user/components/molecules'

export default {
  title: 'Components/Molecules/InputNumberTags',
  component: InputNumberTags,
  argTypes: {
    format: {
      description: 'Input aceita formatação dos numeros',
      type: 'string',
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
    return (
      <InputNumberTags
        format="###.###.#.#"
        placeholder="Texto do placeholder"
        label="Texto do label"
      />
    )
  },
}
