import { applyTailwind, render } from '../../../test/functions'
import { Table } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Table />', () => {
  it('should render components correctly', () => {
    const { getByTestId } = render(
      <Table.TableRoot>
        <Table.TableHeader>
          <Table.TableRow>
            <Table.TableHeaderCell>Head</Table.TableHeaderCell>
          </Table.TableRow>
        </Table.TableHeader>

        <Table.TableBody>
          <Table.TableRow>
            <Table.TableBodyCell>Data</Table.TableBodyCell>
          </Table.TableRow>
        </Table.TableBody>
      </Table.TableRoot>,
    )

    const sut = getByTestId('table-root')

    expect(sut).toHaveTextContent('Head')
    expect(sut).toHaveTextContent('Data')
  })
  it('should render row component correctly', () => {
    const { getByTestId } = render(
      <Table.TableRoot>
        <Table.TableHeader>
          <Table.TableRow>
            <Table.TableHeaderCell>Head</Table.TableHeaderCell>
          </Table.TableRow>
        </Table.TableHeader>
      </Table.TableRoot>,
    )

    const sut = getByTestId('table-row')

    expect(sut).toHaveClass('rounded-lg')
  })
  it('should render header cell component correctly', () => {
    const { getByTestId } = render(
      <Table.TableRoot>
        <Table.TableHeader>
          <Table.TableRow>
            <Table.TableHeaderCell>Head</Table.TableHeaderCell>
          </Table.TableRow>
        </Table.TableHeader>

        <Table.TableBody>
          <Table.TableRow>
            <Table.TableBodyCell>Data</Table.TableBodyCell>
          </Table.TableRow>
        </Table.TableBody>
      </Table.TableRoot>,
    )

    const sut = getByTestId('table-header-cell')

    expect(sut).toHaveTextContent('Head')
  })
  it('should render body cell component correctly', () => {
    const { getByTestId } = render(
      <Table.TableRoot>
        <Table.TableHeader>
          <Table.TableRow>
            <Table.TableHeaderCell>Head</Table.TableHeaderCell>
          </Table.TableRow>
        </Table.TableHeader>

        <Table.TableBody>
          <Table.TableRow>
            <Table.TableBodyCell>Data</Table.TableBodyCell>
          </Table.TableRow>
        </Table.TableBody>
      </Table.TableRoot>,
    )

    const sut = getByTestId('table-data-cell')

    expect(sut).toHaveTextContent('Data')
  })
  it('should render skeleton component with loading correctly', () => {
    const { getByTestId } = render(
      <Table.TableRoot loading={true}>
        <Table.TableHeader>
          <Table.TableRow>
            <Table.TableHeaderCell>Head</Table.TableHeaderCell>
          </Table.TableRow>
        </Table.TableHeader>

        <Table.TableBody>
          <Table.TableRow>
            <Table.TableBodyCell>Data</Table.TableBodyCell>
          </Table.TableRow>
        </Table.TableBody>
      </Table.TableRoot>,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton table-auto')
  })
})
