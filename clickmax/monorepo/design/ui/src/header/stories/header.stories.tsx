import type { Meta, StoryObj } from '@storybook/react'
import { Button } from '../../button'
import { Icons } from '../../icons'
import { Tabs } from '../../tabs'
import { Header } from '..'

const meta: Meta = {
  title: 'Components/Header',
  tags: ['autodocs'],
}

export const Assembled: StoryObj<(typeof Header)['Assembled']> = {
  args: {
    navigation: (
      <>
        <a href="/">Voltar</a>
      </>
    ),
    title: 'Olá, Thiago Finch',
    subtitle: 'veja suas últimas atualizações',
    description:
      'Escolha abaixo um dos templates de funil que já foram testados e aprovados em sua eficiência, ou crie um template em branco para você personalizar de seu jeito.',
    actions: (
      <>
        <Icons.MessageQuestionCheckmark />
        <Icons.HornTrumped />
      </>
    ),
    buttonGroup: <Button>Button</Button>,
    tabs: (
      <Tabs.TabsGroup>
        <Tabs.TabItem active>
          <span>Tab 1</span>
        </Tabs.TabItem>
        <Tabs.TabItem active={false}>
          <span>Tab 2</span>
        </Tabs.TabItem>
        <Tabs.TabItem active={false}>
          <span>Tab 3</span>
        </Tabs.TabItem>
      </Tabs.TabsGroup>
    ),
  },
  render: (args) => <Header.Assembled {...args} />,
}

export const Heading: StoryObj<(typeof Header)['Heading']> = {
  render: (_args) => (
    <Header.Heading>
      <Header.Navigation>Voltar</Header.Navigation>
      <Header.Title>Title</Header.Title>
      <Header.Subtitle>Subtitle</Header.Subtitle>
    </Header.Heading>
  ),
}

export const Actions: StoryObj<(typeof Header)['Actions']> = {
  render: (_args) => (
    <Header.Actions>
      <Icons.MessageQuestionCheckmark />
      <Icons.HornTrumped />
    </Header.Actions>
  ),
}

export default meta
