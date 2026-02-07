import { expect, it } from 'vitest'

import reduceToQueryString from '.'

it('should convert an object to a query string correctly', () => {
	const object = {
		search: undefined,
		page: 1,
		tags: [1, 2, 3],
		type: 'test',
		isTest: false,
	}
	const sut = new URLSearchParams(reduceToQueryString(object))

	expect(sut.get('search') || undefined).toEqual(object.search)
	expect(sut.getAll('tags[]').map(Number)).toEqual(object.tags)
	expect(Number(sut.get('page'))).toEqual(object.page)
	expect(sut.get('type')).toEqual(object.type)
	expect(Boolean(sut.get('isTest'))).toEqual(object.isTest)
})
