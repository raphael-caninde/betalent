import type { Meta, StoryObj } from '@storybook/react'
import { BoxBodyText, BoxItemSubtitle, BoxItemTitle, BoxRoot, BoxTitle } from '..'

const meta: Meta = {
  title: 'Components/Box',
  tags: ['autodocs'],
}

export const Assembled: StoryObj = {
  render: (_) => (
    <div className="bg-gray-50 p-6">
      <BoxRoot>
        <BoxTitle>Title</BoxTitle>
        <BoxBodyText>Body Text</BoxBodyText>
        <BoxItemTitle>Item Title</BoxItemTitle>
        <BoxItemSubtitle>Item Subtitle</BoxItemSubtitle>
      </BoxRoot>
    </div>
  ),
}

export default meta
