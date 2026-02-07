import type { Meta, StoryObj } from '@storybook/react'
import { cn } from '../../cn'
import { HoverCard } from '../../hover-card'
import { Icons } from '../../icons'
import { StatisticsBadge } from '../../statistics-badge'
import { Table } from '..'

const meta: Meta = {
  title: 'Components/Table',
  tags: ['autodocs'],
}

const columns = [
  { name: 'Funil' },
  { name: 'Status' },
  { name: 'Link' },
  { name: 'Origem' },
  { name: 'Número de páginas' },
] as const

const data = [
  {
    funnelName: 'PLR - tech',
    status: {
      ratio: 5.2,
      type: 'neutral',
    },
    link: 'https://projetotech.xyz/p...',
    origen: 'Clickmax',
    pageCount: 110,
    views: 1.0,
    pageviews: 20.0,
  },
  {
    funnelName: 'PLR - tech',
    status: {
      ratio: 5.2,
      type: 'neutral',
    },
    link: 'https://projetotech.xyz/p...',
    origen: 'Clickmax',
    pageCount: 110,
    views: 1.0,
    pageviews: 20.0,
  },
  {
    funnelName: 'PLR - tech',
    status: {
      ratio: 5.2,
      type: 'neutral',
    },
    link: 'https://projetotech.xyz/p...',
    origen: 'Clickmax',
    pageCount: 110,
    views: 1.0,
    pageviews: 20.0,
  },
] as const

export const Assembled: StoryObj<typeof Table> = {
  render: () => (
    <div className="h-[300px] bg-gray-50 p-6">
      <Table.TableRoot>
        <Table.TableHeader>
          <Table.TableRow>
            {columns.map(({ name }) => (
              <Table.TableHeaderCell key={name}>{name}</Table.TableHeaderCell>
            ))}
          </Table.TableRow>
        </Table.TableHeader>

        <Table.TableBody>
          {data.map((content, cellIndex) => (
            <HoverCard.Root key={cellIndex} openDelay={300} closeDelay={100}>
              <HoverCard.Trigger asChild>
                <Table.TableRow
                  className={cn('transition-colors duration-300 hover:bg-gray-100', {
                    'border-gray-100 border-t': cellIndex !== 0,
                  })}
                >
                  <Table.TableBodyCell>{content.funnelName}</Table.TableBodyCell>
                  <Table.TableBodyCell>
                    <StatisticsBadge rate={1} type="neutral" />
                  </Table.TableBodyCell>
                  <Table.TableBodyCell>
                    <a href={content.link}>https://funiltech.clickmax.com</a>
                  </Table.TableBodyCell>
                  <Table.TableBodyCell>{content.origen}</Table.TableBodyCell>
                  <Table.TableBodyCell>{content.pageCount}</Table.TableBodyCell>
                </Table.TableRow>
              </HoverCard.Trigger>
              <HoverCard.Portal>
                <HoverCard.Content sideOffset={-110} align="end">
                  <div className="flex w-full gap-6">
                    <Icons.Share />
                    <Icons.Duplicate />
                    <Icons.Edit />
                    <Icons.List />
                    <Icons.File />
                    <Icons.Inspect />
                    <Icons.Settings />
                    <Icons.Delete />
                  </div>
                </HoverCard.Content>
              </HoverCard.Portal>
            </HoverCard.Root>
          ))}
        </Table.TableBody>
      </Table.TableRoot>
    </div>
  ),
}

export default meta
