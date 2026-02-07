import { colors } from '@clickmax/ui-preset'
import { applyTailwind, fireEvent, render, toRgbAlphaString } from '../../../test/functions'
import { assembleTableColumns, assembleTableData } from '../../assembleTable'
import type { TableColumn, TableData } from '../../types'
import { TableBox } from '..'

beforeAll(() => {
  applyTailwind()
})

const columns: TableColumn[] = [
  { content: 'Header 1' },
  { content: 'Header 2' },
  { content: 'Header 3' },
]
const data: TableData[] = [
  {
    cells: [{ content: 'Data 1' }, { content: 'Data 2' }, { content: 'Data 3' }],
  },
]

describe('<TableBox />', () => {
  it('should render assembled component', () => {
    const { getByTestId, queryByText } = render(
      <TableBox.Assembled title="Title" columns={columns} data={data} emptyText="Empty text" />,
    )

    const box = getByTestId('box-root')

    expect(box).toHaveTextContent('Title')
    expect(box).toHaveTextContent('Header 1')
    expect(box).toHaveTextContent('Header 2')
    expect(box).toHaveTextContent('Header 3')
    expect(box).toHaveTextContent('Data 1')
    expect(box).toHaveTextContent('Data 2')
    expect(box).toHaveTextContent('Data 3')
    expect(queryByText('Empty text')).not.toBeInTheDocument()
  })

  it('should render empty state', () => {
    const { getByTestId, queryByText } = render(
      <TableBox.Assembled title="Title" columns={columns} data={[]} emptyText="Empty text" />,
    )

    const box = getByTestId('box-root')

    expect(box).toHaveTextContent('Title')
    expect(box).not.toHaveTextContent('Header 1')
    expect(queryByText('Empty text')).toBeInTheDocument()
  })

  it('should render header correctly', () => {
    const { getAllByTestId } = render(
      <table>
        <thead>
          <tr>
            {assembleTableColumns({
              columns,
              HeaderCell: TableBox.HeaderCell,
            })}
          </tr>
        </thead>
      </table>,
    )

    const sut = getAllByTestId('table-header-cell')

    expect(sut[0]).toHaveClass('cm-box-body-text pb-[35px] text-start')
    expect(sut[0]).not.toHaveClass('pr-3')
    expect(sut[1]).toHaveClass('text-center')
    expect(sut[1]).not.toHaveClass('pl-3 pr-3')
    expect(sut[2]).toHaveClass('text-center pr-3')
    expect(sut[2]).not.toHaveClass('pl-3')
  })

  it('should render body correctly', () => {
    const { getAllByTestId } = render(
      <table>
        <tbody>
          {assembleTableData({
            data,
            DataCell: TableBox.DataCell,
            Row: TableBox.Row,
          })}
        </tbody>
      </table>,
    )

    const dataCells = getAllByTestId('table-data-cell')

    const bodyRows = getAllByTestId('table-body-row')

    fireEvent.mouseOver(bodyRows[0] as Element)

    expect(getComputedStyle(bodyRows[0] as Element).backgroundColor).toBe(
      toRgbAlphaString(colors.light.gray['200']),
    )
    expect(dataCells[0]).toHaveClass('py-[26px] text-sm font-medium text-gray-700 rounded-l-lg')
    expect(dataCells[0]).not.toHaveClass('rounded-r-lg pr-3')
    expect(dataCells[1]).not.toHaveClass('rounded-r-lg pr-3 rounded-l-lg pl-3')
    expect(dataCells[2]).toHaveClass('rounded-r-lg pr-3')
    expect(dataCells[2]).not.toHaveClass('py-[26px] text-sm font-medium text-gray-700 rounded-l-lg')
  })

  it('should render root component with loading correctly', () => {
    const { getByTestId } = render(
      <TableBox.Root loading={true} columns={columns} data={[]} emptyText="Empty text" />,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton table-auto')
  })

  it('should render assembled component with loading correctly', () => {
    const { getByTestId } = render(
      <TableBox.Assembled
        loading={true}
        title="Title"
        columns={columns}
        data={[]}
        emptyText="Empty text"
      />,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton table-auto')
  })
})
