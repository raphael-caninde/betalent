import { LandingPage } from '@/components/organisms'
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

test('render screen', () => {
	render(<LandingPage />)

	const h1 = screen.getByRole('heading', { level: 1 })

	expect(h1).toBeInTheDocument()
})

it('snap shot matches', () => {
	const tree = render(<LandingPage />)

	expect(tree).toMatchSnapshot()
})
