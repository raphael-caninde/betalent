import {
	PREVIEW_URL,
	S3_TREATED_URL,
	S3_WATERMARK_URL,
} from '@/constants/appConfig'
import { expect, describe, it } from 'vitest'

import Formatters from '.'

describe('Format Date', () => {
	it('should format date correctly when format is "1"', () => {
		const date = '2023-04-07'

		const sut = Formatters.date(date, 1)

		expect(sut).toEqual('07 de abril de 2023')
	})
})

describe('Format Image Links', () => {
	it('should format preview image link correctly', () => {
		const slug = 'event_1/20220612083030_IMG_7902_A.jpg'

		const sut = Formatters.imageLink('preview', slug)

		expect(sut).toEqual(`${PREVIEW_URL}${slug}`)
	})

	it('should format treated image link correctly', () => {
		const slug = 'event_1/20220612083030_IMG_7902_A.jpg'

		const sut = Formatters.imageLink('treated', slug)

		expect(sut).toEqual(`${S3_TREATED_URL}${slug}`)
	})

	it('should format watertmark image link correctly', () => {
		const slug = 'event_1/20220612083030_IMG_7902_A.jpg'

		const sut = Formatters.imageLink('watermark', slug)

		expect(sut).toEqual(`${S3_WATERMARK_URL}${slug}`)
	})
})
