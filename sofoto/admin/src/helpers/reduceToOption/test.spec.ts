import { expect, it } from 'vitest'

import reduceToOption from '.'

it('should reduce an object to select options', () => {
	const sut = reduceToOption({ id: 1, title: 'testing' })

	expect(sut).toMatchObject({ value: 1, label: 'testing' })
})
