import type { Meta, StoryObj } from '@storybook/react'
import { StatisticsBadge } from '../../statistics-badge'
import { TableBox } from '..'

const meta: Meta = {
  title: 'Components/TableBox',
  tags: ['autodocs'],
}

const data = [
  {
    cloakerName: 'Cloaker de venda Nômade Milionário',
    projectName: 'Projeto Nômade Milionário',
    totalAcesses: 300,
    released: 187,
    blocked: 2,
    growth: {
      ratio: 5.2,
      type: 'neutral',
    },
  },
  {
    cloakerName: 'Cloaker sou invisível',
    projectName: 'Projeto Nômade Milionário',
    totalAcesses: 300,
    released: 187,
    blocked: 2,
    growth: {
      ratio: 5.2,
      type: 'descendent',
    },
  },
] as const

export const Assembled: StoryObj<(typeof TableBox)['Assembled']> = {
  args: {
    title: 'Cloakers mais acessados',
    columns: [
      { content: 'Cloaker' },
      { content: 'Acessos totais' },
      { content: 'Liberados' },
      { content: 'Bloqueados' },
      { content: 'Crescimento' },
    ],
    data: data.map(({ cloakerName, projectName, totalAcesses, released, blocked, growth }) => {
      return {
        cells: [
          {
            content: (
              <a href="#link">
                <p className="cm-box-item-title">{cloakerName}</p>
                <p className="cm-box-item-subtitle flex gap-2">{projectName}</p>
              </a>
            ),
          },
          {
            content: <p>{totalAcesses}</p>,
          },
          {
            content: <p>{released}</p>,
          },
          {
            content: <p>{blocked}</p>,
          },
          {
            content: <StatisticsBadge rate={growth.ratio} type={growth.type} />,
          },
        ],
      }
    }),
  },
  render: (args) => (
    <div className="h-[300px] bg-gray-50 p-6">
      <TableBox.Assembled {...args} />
    </div>
  ),
}

export const Empty: StoryObj<(typeof TableBox)['Assembled']> = {
  args: {
    title: 'Cloakers mais acessados',
    columns: [
      { content: 'Cloaker' },
      { content: 'Acessos totais' },
      { content: 'Liberados' },
      { content: 'Bloqueados' },
      { content: 'Crescimento' },
    ],
    data: [],
    emptyText: 'Você ainda não criou nenhum Cloaker.',
  },
  render: (args) => (
    <div className="h-[300px] bg-gray-50 p-6">
      <TableBox.Assembled {...args} />
    </div>
  ),
}

export default meta
