import { render } from '@testing-library/react'
import { forwardRef } from 'react'
import type { TableColumn, TableData } from '../../types'
import { assembleTableColumns } from '../assemble-table-column'
import { assembleTableData } from '../assemble-table-data'

function assertHeaderCellProps(sut: HTMLElement, props: object): void {
  expect(sut).toHaveClass('test')
  expect(sut).toHaveAttribute('align')
  expect(sut).toHaveTextContent('Header 1')
  expect(props).toHaveProperty('index', 0)
  expect(props).toHaveProperty('lastIndex', true)
}

function assertRowProps(props: { [x: string]: unknown; children: React.JSX.Element[] }): void {
  expect(props).toHaveProperty('index', 0)
  expect(props).toHaveProperty('lastIndex', true)
  expect(props.children).toHaveLength(1)
}

function assertDataCellProps(props: object): void {
  expect(props).toHaveProperty('index', 0)
  expect(props).toHaveProperty('lastIndex', true)
  expect(props).toHaveProperty('children', 'Cell 1')
}

describe('assembleColumns()', () => {
  it('should render with custom HeaderCell correctly', () => {
    const columns: TableColumn[] = [{ content: 'Header 1' }]

    const assembledColumns = assembleTableColumns({
      columns,
      HeaderCell: (props) => (
        <th
          data-cm-component="table-header-cell"
          align="center"
          {...props}
          className={`test ${props.className}`}
        />
      ),
    })

    const { getByTestId } = render(
      <table>
        <thead>
          <tr>{assembledColumns}</tr>
        </thead>
      </table>,
    )

    const headerCellProps = assembledColumns[0]?.props as object

    const sut = getByTestId('table-header-cell')
    assertHeaderCellProps(sut, headerCellProps)
  })

  it('should render with custom props correctly', () => {
    const columns: TableColumn[] = [
      { content: 'Header 1', props: { className: 'test', align: 'center' } },
    ]

    const assembledColumns = assembleTableColumns({
      columns,
    })

    const { getByTestId } = render(
      <table>
        <thead>
          <tr>{assembledColumns}</tr>
        </thead>
      </table>,
    )

    const headerCellProps = assembledColumns[0]?.props as object

    const sut = getByTestId('table-header-cell')
    assertHeaderCellProps(sut, headerCellProps)
  })
})

describe('assembleData()', () => {
  it('it should render with custom DataCell correctly', () => {
    const data: TableData[] = [{ cells: [{ content: 'Cell 1' }] }]

    const assembledData = assembleTableData({
      data,
      DataCell: (props) => (
        <td data-cm-component="table-data-cell" {...props} className="test" align="center" />
      ),
    })

    const { getByTestId } = render(
      <table>
        <tbody>{assembledData}</tbody>
      </table>,
    )

    const rowProps = assembledData[0]?.props as {
      [x: string]: unknown
      children: React.JSX.Element[]
    }
    const dataCellProps = rowProps.children[0]?.props as object

    const sut = getByTestId('table-data-cell')

    expect(sut).toHaveTextContent('Cell 1')
    expect(sut).toHaveAttribute('align', 'center')
    expect(sut).toHaveClass('test')
    assertRowProps(rowProps)
    assertDataCellProps(dataCellProps)
  })

  it('it should render with custom Row correctly', () => {
    const data: TableData[] = [{ cells: [{ content: 'Cell 1' }] }]

    const CustomRow = forwardRef<HTMLTableRowElement, React.ComponentProps<'tr'>>((props, ref) => (
      <tr ref={ref} data-cm-component="table-row" {...props} className="test" />
    ))

    const assembledData = assembleTableData({
      data,
      Row: CustomRow,
    })

    const { getByTestId } = render(
      <table>
        <tbody>{assembledData}</tbody>
      </table>,
    )

    const rowProps = assembledData[0]?.props as {
      [x: string]: unknown
      children: React.JSX.Element[]
    }
    const dataCellProps = rowProps.children[0]?.props as object

    const sut = getByTestId('table-row')

    expect(sut).toHaveTextContent('Cell 1')
    expect(sut).toHaveClass('test')
    assertRowProps(rowProps)
    assertDataCellProps(dataCellProps)
  })
})
