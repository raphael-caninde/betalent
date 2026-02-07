import type { Meta, StoryObj } from '@storybook/react'
import { Box } from '../../box'
import { ListBox } from '..'

const meta: Meta = {
  title: 'Components/ListBox',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<(typeof ListBox)['Assembled']> = {
  argTypes: {
    title: {
      type: 'string',
      description: 'Box Title <br /> `string` `required`',
    },
    items: {
      type: 'symbol',
      description: '`React.JSX.Element[]` `required`',
    },
    emptyText: {
      type: 'string',
      description: 'Text that will be show when `items` is a empty array',
    },
    loading: {
      type: 'boolean',
      description: 'If true, will show a skeleton loading',
    },
  },
  render: (_) => (
    <div className="bg-gray-50 p-6">
      <ListBox.Assembled
        title="Cloakers mais acessados"
        emptyText="Você ainda não criou nenhum Cloaker."
        items={[
          <li className="flex items-start gap-6 p-2" key={1}>
            <img
              src="https://placehold.co/1280x720"
              alt=""
              className="h-[72px] w-[104px] rounded-lg object-cover"
            />

            <div>
              <Box.ItemTitle>Template de vendas Emagreça em 2 dias</Box.ItemTitle>

              <Box.ItemSubtitle className="pt-2">Projeto Detox 360</Box.ItemSubtitle>
            </div>

            <Box.BodyText>Há 5 horas</Box.BodyText>
          </li>,
          <li className="flex items-start gap-6 p-2" key={2}>
            <img
              src="https://placehold.co/1280x720"
              alt=""
              className="h-[72px] w-[104px] rounded-lg object-cover"
            />

            <div>
              <Box.ItemTitle>Template de vendas Emagreça em 2 dias</Box.ItemTitle>

              <Box.ItemSubtitle className="pt-2">Projeto Detox 360</Box.ItemSubtitle>
            </div>

            <Box.BodyText>Há 5 horas</Box.BodyText>
          </li>,
        ]}
      />
    </div>
  ),
}

export const List: StoryObj<(typeof ListBox)['List']> = {
  argTypes: {
    className: {
      type: 'string',
      description: '`string`',
    },
    items: {
      type: 'symbol',
      description: '`React.JSX.Element[]` `required`',
    },
    emptyText: {
      type: 'string',
      description: 'Text that will be show when `items` is a empty array',
    },
    loading: {
      type: 'boolean',
      description: 'If true, will show a skeleton loading',
    },
  },
  render: (_) => (
    <ListBox.List
      emptyText="Empty Text"
      items={[
        <li className="flex items-start gap-6" key={1}>
          <img
            src="https://placehold.co/1280x720"
            alt=""
            className="h-[72px] w-[104px] rounded-lg object-cover"
          />

          <div>
            <Box.ItemTitle>Template de vendas Emagreça em 2 dias</Box.ItemTitle>

            <Box.ItemSubtitle className="pt-2">Projeto Detox 360</Box.ItemSubtitle>
          </div>

          <Box.BodyText>Há 5 horas</Box.BodyText>
        </li>,
        <li className="flex items-start gap-6" key={2}>
          <img
            src="https://placehold.co/1280x720"
            alt=""
            className="h-[72px] w-[104px] rounded-lg object-cover"
          />

          <div>
            <Box.ItemTitle>Template de vendas Emagreça em 2 dias</Box.ItemTitle>

            <Box.ItemSubtitle className="pt-2">Projeto Detox 360</Box.ItemSubtitle>
          </div>

          <Box.BodyText>Há 5 horas</Box.BodyText>
        </li>,
      ]}
    />
  ),
}

export const Empty: StoryObj<(typeof ListBox)['Assembled']> = {
  render: (_) => (
    <div className="h-[300px] w-[500px] bg-gray-50 p-6">
      <ListBox.Assembled
        title="Cloakers mais acessados"
        emptyText="Você ainda não criou nenhum Cloaker."
        items={[]}
      />
    </div>
  ),
}

export default meta
