import { Switch } from '@clickmax/user/components/atoms'
import { useState } from 'react'

export default {
  title: 'Components/Atoms/Switch',
  component: Switch,
  argTypes: {
    enabled: {
      description: 'Estado que indica se o switch está habilitado ou não',
      table: {
        type: { summary: 'boolean' },
      },
    },
    onChange: {
      description: 'Função que será disparada quando o switch mudar de estado',
      table: {
        category: 'Eventos',
        type: {
          summary: '(checked: boolean) => void',
        }
      },
    }
  }
}

export const Default = {
  render: (args) => {
    const [enabled, setEnabled] = useState(args.enabled)

    return <Switch enabled={enabled} onChange={setEnabled} />
  }
}
