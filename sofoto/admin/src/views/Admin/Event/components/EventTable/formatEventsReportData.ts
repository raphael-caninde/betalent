import {
	CreateCellWithTotalProps,
	DataEntry,
	EventsReportData,
	MountMultiplesLinesProps,
} from '@/models/eventsReport.model'

import { Tag } from '.'

const colorTags: Record<string, string> = {
	BMW: '#D0D0D0',
	Kawasaki: '#D9EAD3',
	Triumph: '#FFFFFF',
	Outras: '#EAD1DD',
	Suzuki: '#FFF3CC',
	Yamaha: '#C9DBF8',
	Honda: '#EA9999',
	'Royal Enfield': '#88BC77',
	KTM: '#FFFFFF',
	Ducati: '#FFFFFF',
}

/**
 * Usamos a genericList para comparar a posição do index da tag com a posição da coluna na tabela
 */
function createCellWithTotal({
	totalImages,
	line,
	lines,
	creators,
	genericList,
}: CreateCellWithTotalProps) {
	totalImages.forEach(({ tag: genericTag, total }) => {
		const indexColumn = genericList.indexOf(genericTag)
		const cell = Array(creators?.length).fill(0)

		total.forEach(({ creator, total: value }) => {
			const creatorIndex = creators?.indexOf(creator)

			cell[creatorIndex] = value === 0 ? '-' : value
		})

		line[indexColumn] = cell
		lines[indexColumn] = cell
	})
}

function mountMultiplesLines({
	creators,
	genericList,
	secondaryList,
	tableLines,
}: MountMultiplesLinesProps) {
	const multipleLines: Array<Array<Array<number | string>>> = Array.from(
		{ length: genericList.length },
		() => {
			return Array.from({ length: secondaryList.length }, () => {
				return Array(creators?.length).fill(0)
			})
		}
	)

	tableLines.forEach((line, indexSecondary) => {
		line.forEach((cell, indexGenerics) => {
			multipleLines[indexGenerics][indexSecondary] = cell
		})
	})

	return multipleLines
}

export function formatEventsReportData(
	data: EventsReportData,
	generic: Array<Tag>
) {
	const genericList = generic.map(({ label }) => label)

	const mainTag = Object.keys(data[0])[0]

	const creators = data[0]?.[mainTag]?.imagesByTags[0].totalImages[0].total.map(
		({ creator }) => {
			return creator
		}
	)

	const dataTable: Array<DataEntry> = []

	data.forEach((tag) => {
		let tableLines: Array<Array<Array<number | string>>> = []
		let oneLine: Array<Array<number>> = []
		const secondaryList: Array<string> = []

		const tagName = Object.keys(tag)[0]
		const { imagesByTags, hasSecondaryTags, total: tagTotal } = tag[tagName]

		const line: Array<Array<number>> = Array.from(
			{ length: genericList.length },
			() => Array(creators?.length).fill(0)
		)

		imagesByTags.forEach(({ totalImages, secondary, total }) => {
			const lines: Array<Array<number | string>> = Array.from(
				{ length: genericList.length },
				() => Array(creators?.length).fill(0)
			)

			createCellWithTotal({ creators, totalImages, genericList, line, lines })

			if (hasSecondaryTags) {
				const verifySecondary =
					`${secondary} (${total}) ` || 'Padrão não encontrado'

				tableLines.push(lines)
				secondaryList.push(verifySecondary)
			} else {
				oneLine = line
			}
		})

		if (hasSecondaryTags) {
			tableLines = mountMultiplesLines({
				creators,
				genericList,
				hasSecondaryTags,
				secondaryList,
				tableLines,
			})
		}

		const color = colorTags[tagName]

		dataTable.push({
			tag: `${tagName} (${tagTotal})`,
			data: tableLines.concat(oneLine),
			hasSecondaryTags,
			secondary: secondaryList,
			color,
		})
	})

	return { genericList, creators, tagName: dataTable }
}
