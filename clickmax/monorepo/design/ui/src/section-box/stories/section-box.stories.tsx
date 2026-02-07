import type { Meta, StoryObj } from '@storybook/react'
import { SectionBox } from '..'

const meta: Meta = {
  title: 'Components/SectionBox',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<(typeof SectionBox)['Assembled']> = {
  args: {
    title: 'Dados pessoais',
    subtitle: 'Informações básicas sobre sua conta',
  },
  render: (args) => (
    <div className="w-[800px] bg-gray-base p-6">
      <SectionBox.Assembled {...args}>
        <div className="h-[300px] w-full">
          <p>Children:</p>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc iaculis nisi mi, sed
            ultricies mi rutrum fringilla. Sed eget ipsum in justo interdum interdum. Duis erat
            urna, ullamcorper eget lectus id, dictum condimentum tortor. In blandit lobortis
            sollicitudin. Praesent sed malesuada turpis. Proin auctor a nulla ac laoreet.
          </p>
        </div>
      </SectionBox.Assembled>
    </div>
  ),
}

export default meta
