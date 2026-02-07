import { applyTailwind, render } from '../../../test/functions'
import { PrimitiveTable } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<PrimitiveTable />', () => {
  it('should render components correctly', () => {
    const { getByTestId } = render(
      <PrimitiveTable.Root>
        <PrimitiveTable.Header>
          <PrimitiveTable.Row>
            <PrimitiveTable.HeaderCell>Head</PrimitiveTable.HeaderCell>
          </PrimitiveTable.Row>
        </PrimitiveTable.Header>

        <PrimitiveTable.Body>
          <PrimitiveTable.Row>
            <PrimitiveTable.DataCell>Data</PrimitiveTable.DataCell>
          </PrimitiveTable.Row>
        </PrimitiveTable.Body>
      </PrimitiveTable.Root>,
    )

    const sut = getByTestId('table-root')

    expect(sut).toHaveTextContent('Head')
    expect(sut).toHaveTextContent('Data')
  })
})
