interface Total {
	creator: string
	total: number
}

interface TotalImages {
	tag: string
	total: Array<Total>
}

interface ImagesByTags {
	total: number
	secondary: string | null
	totalImages: Array<TotalImages>
}

interface Brand {
	hasSecondaryTags: boolean
	imagesByTags: Array<ImagesByTags>
	total: number
}

export type EventsReportData = Array<{
	[brand: string]: Brand
}>

export interface DataEntry {
	tag: string
	data: Array<Array<Array<number | string>>>
	hasSecondaryTags: boolean
	secondary: Array<string>
	color: string
}

export interface CreateCellWithTotalProps {
	totalImages: Array<TotalImages>
	line: Array<Array<number | string>>
	lines: Array<Array<number | string>>
	creators: Array<string>
	genericList: Array<string>
}

export interface EventsReportDataTable {
	genericList: Array<string>
	creators: Array<string>
	tagName: Array<DataEntry>
}

export interface MountMultiplesLinesProps {
	hasSecondaryTags: boolean
	genericList: Array<string>
	creators: Array<string>
	secondaryList: Array<string>
	tableLines: Array<Array<Array<number | string>>>
}
