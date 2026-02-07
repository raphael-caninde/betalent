import { useColorMode } from '@chakra-ui/system'

export default function useSyncTheme() {
	const navy900 = '#0b1437'
	const secondaryGray300 = '#F4F7FE'

	const storageColorMode = localStorage.getItem('chakra-ui-color-mode')
	const { colorMode: internalColorMode } = useColorMode()

	if (!storageColorMode) {
		return false
	}

	if (storageColorMode !== internalColorMode) {
		if (storageColorMode === 'light') {
			document.body.style.backgroundColor = secondaryGray300
		} else {
			document.body.style.backgroundColor = navy900
		}

		return true
	}

	if (storageColorMode === internalColorMode) {
		if (storageColorMode === 'light') {
			document.body.style.backgroundColor = secondaryGray300
		} else {
			document.body.style.backgroundColor = navy900
		}
	}

	return false
}
