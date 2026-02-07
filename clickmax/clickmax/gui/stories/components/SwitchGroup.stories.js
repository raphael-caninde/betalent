import { SwitchGroup } from '@clickmax/user/components/molecules'
import { useState } from 'react'

export default {
  title: 'Components/Molecules/SwitchGroup',
  component: SwitchGroup,
  argTypes: {
    enabled: {
      description: 'Estado que indica se o switch está habilitado ou não',
      type: 'boolean',
    },
    onChange: {
      description: 'Função que será disparada quando o switch mudar de estado',
      category: 'Eventos',
      type: '(e: boolean) => void',
    },
    label: {
      description: 'Texto a ser exibido',
      type: 'string',
    },
  },
}

export const Default = {
  render: (args) => {
    const [enabled, setEnabled] = useState(false)

    return (
      <SwitchGroup
        enabled={enabled}
        onChange={(e) => setEnabled(e)}
        label="Texto a ser exibido"
      />
    )
  },
}
