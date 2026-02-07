import { Input, Label } from '@clickmax/user/components/atoms'

/**
 * O componente ``Input`` possui o mesmo funcionamento e recebe os mesmos atributos da tag html ``input``.
 *
 * No entanto, possui um atributo a mais ``error`` para controlar a mensagem de erro das validações.
 *
*/
export default {
  title: 'Components/Atoms/Input',
  tags: ['autodocs'],
  component: Input,
}

export const Default = {
  render: (args) => (
    <div className='max-w-xs'>
      <Input {...args} type="email" id="email" placeholder="example@email.com" />
    </div>
  )
}

export const Error = {
  args: {
    value: 'wrong.email.com',
    error: 'Insira um email válido'
  },
  render: (args) => (
    <div className='max-w-xs'>
      <Input {...args} type="email" id="email" placeholder="example@email.com" />
    </div>
  )
}

export const Disabled = {
  render: (args) => (
    <div className='max-w-xs'>
      <Input {...args} disabled type="email" id="email" placeholder="example@email.com" />
    </div>
  )
}

export const InputWithLabel = {
  render: (args) => (
    <div className='max-w-xs'>
      <Label htmlFor="email">Email</Label>
      <Input className="mt-1" type="email" id="email" placeholder="example@email.com" />
    </div>
  )
}
