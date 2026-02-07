import { Button } from '@clickmax/user/components/atoms'

export default {
  title: 'Components/Atoms/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    onClick: {
      description: 'Função do botão',
    },
    text: {
      description: 'Texto do botão'
    }
  },
  args: {
    onClick: () => { console.log('clicked') },
    text: 'button',
  }
}

export const Primary = {
  render: (args) => {
    return (
      <Button onClick={args.onClick} className='btn btn-primary'>{args.text}</Button>
    )
  }
}

export const Outlined = {
  render: (args) => {
    return (
      <Button onClick={args.onClick} className='btn btn-outlined'>{args.text}</Button>
    )
  }
}

export const OutlinedPrimary = {
  render: (args) => {
    return (
      <Button onClick={args.onClick} className='btn btn-outlined-primary'>{args.text}</Button>
    )
  }
}

export const Ghost = {
  render: (args) => {
    return (
      <Button onClick={args.onClick} className='btn btn-ghost'>{args.text}</Button>
    )
  }
}
