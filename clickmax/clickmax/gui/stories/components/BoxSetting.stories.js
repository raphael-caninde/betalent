import { BoxSetting } from '@clickmax/user/components/molecules'
import { RadioGroup } from '@clickmax/user/components/atoms'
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
  title: 'Components/Molecules/BoxSetting',
  component: BoxSetting,
  argTypes: {
    items: {
      description: 'Descrição',
      title: 'Titulo',
    },
  },
}

export const Default = {
  render: (args) => {
    const [group, setGroup] = useState(false)

    return (
        <BoxSetting title='Titulo da box' description='Descrição da box' >
            <RadioGroup itens={optionsButton} value={group} onChange={setGroup} />
        </BoxSetting>
    )
  },
}
