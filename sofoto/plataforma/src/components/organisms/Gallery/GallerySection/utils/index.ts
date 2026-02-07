import { SelectOption } from '@/components/atoms/Select'

export const isMainTypeSelected = (selectedMainType: SelectOption) =>
	selectedMainType.item !== '' && selectedMainType.value !== ''

export const hasNoSubTypes = (subTypes: SelectOption[]) => subTypes.length === 0

export const isMainAndSubTypeSelected = (selectedSubType: SelectOption) =>
	selectedSubType.item !== '' && selectedSubType.value !== ''

export const isSubTypeDeselected = (selectedSubType: SelectOption) =>
	selectedSubType.item === '' && selectedSubType.value === ''

export const shouldShowStyleComponent = (
	genericTypes: SelectOption[],
	selectedMainType: SelectOption,
	subTypes: SelectOption[],
	selectedSubType: SelectOption
) =>
	genericTypes &&
	genericTypes.length > 0 &&
	((isMainTypeSelected(selectedMainType) && hasNoSubTypes(subTypes)) ||
		(isMainTypeSelected(selectedMainType) &&
			isMainAndSubTypeSelected(selectedSubType)) ||
		(isMainTypeSelected(selectedMainType) &&
			isSubTypeDeselected(selectedSubType)))
