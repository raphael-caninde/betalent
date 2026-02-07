import { Tooltip } from '@clickmax/user/components/atoms'

export default {
  title: 'Components/Molecules/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  argTypes: {
    message: {
      description: 'Texto exibido o Tooltip.'
    },
    side: {
      description: 'Posição do Tooltip'
    },
    children: {
      description: 'Gatilho para ativar o Tooltip'
    }
  },
}

export const Default = {
  render: (args) => {
    return (
      <div className='flex gap-4'>
        <Tooltip message='Tooltip top'>Tooltip top</Tooltip>
        <Tooltip message='Tooltip bottom' side='bottom'>Tooltip bottom</Tooltip>
        <Tooltip message='Tooltip left' side='left'>Tooltip left</Tooltip>
        <Tooltip message='Tooltip right' side='right'>Tooltip right</Tooltip>
      </div>
    )
  },
}
