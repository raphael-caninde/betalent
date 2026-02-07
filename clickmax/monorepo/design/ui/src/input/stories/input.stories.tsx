import type { Meta, StoryFn, StoryObj } from '@storybook/react'
import { Icons } from '../../icons'
import { Input } from '..'
import type { InputField } from '../input-field'

const meta: Meta = {
  title: 'Components/Input',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    colorScheme: {
      control: {
        type: 'select',
        options: ['primary'],
      },
    },
    size: {
      control: {
        type: 'select',
        options: ['small', 'medium'],
      },
    },
  },
}

export const Field: StoryObj<typeof InputField> = {
  args: {
    placeholder: 'Digite aqui...',
    disabled: false,
    error: false,
    textError: 'teste error',
  },
  render: (args) => (
    <div className="h-[100px] w-full min-w-[500px]">
      <Input.Field colorScheme="primary" size="medium" {...args} />
    </div>
  ),
}

export const Pattern: StoryObj<typeof Input.Pattern> = {
  args: {
    placeholder: 'Digite aqui...',
    format: '(##) ####-####',
    mask: '_',
    disabled: false,
    error: false,
    textError: 'teste error',
  },
  render: (args) => (
    <div className="flex h-[100px] w-full min-w-[500px]">
      <Input.Pattern colorScheme="primary" size="medium" {...args} />
    </div>
  ),
}

export const Password: StoryObj<typeof Input.Password> = {
  args: {
    textError: 'teste error',
    error: false,
    disabled: false,
  },
  render: (args) => (
    <div className="flex w-full min-w-[500px]">
      <Input.Password {...args} />
    </div>
  ),
}

export const AdornmentWrapper: StoryObj<typeof Input.AdornmentWrapper> = {
  args: {
    leftAdornment: (
      <Input.Adornment>
        <Icons.CreditCard />
      </Input.Adornment>
    ),
    error: false,
  },
  render: (args) => (
    <div className="flex w-full min-w-[500px]">
      <Input.AdornmentWrapper {...args}>
        <Input.Pattern
          format="(##) ####-####"
          mask="_"
          colorScheme="primary"
          size="medium"
          placeholder="Digite aqui..."
          error={false}
        />
      </Input.AdornmentWrapper>
    </div>
  ),
}

export const Adornment: StoryFn = () => (
  <Input.Adornment side="right">
    <Icons.CreditCard />
  </Input.Adornment>
)

export default meta
