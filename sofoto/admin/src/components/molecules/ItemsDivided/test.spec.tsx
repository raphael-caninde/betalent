import { renderTheme } from '@/test/renderTheme'
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'

import ItemsDivided from '.'

it('should not render when array is empty', () => {
	const { container } = render(<ItemsDivided items={[]} />)

	const items = container.querySelectorAll('div.item-divided')

	expect(items.length).toBe(0)
})

it('should render correctly when has items', async () => {
	const { container, findByText } = render(
		<ItemsDivided items={[{ subtitle: 'test', title: 'testing' }]} />
	)

	const items = container.querySelectorAll('div.item-divided')
	const itemTitle = await findByText(/test$/i)
	const itemSubtitle = await findByText(/testing$/i)

	expect(items.length).toBe(1)
	expect(itemTitle).toBeInTheDocument()
	expect(itemSubtitle).toBeInTheDocument()
})

it('should match snapshot', async () => {
	const { container } = renderTheme(
		<ItemsDivided items={[{ subtitle: 'test', title: 'testing' }]} />
	)

	const item = container.querySelector('div.item-divided')

	expect(item).toMatchSnapshot()
})
