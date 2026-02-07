import React from 'react'

import theme from '@/theme/theme'
import { ChakraProvider } from '@chakra-ui/react'
import { render } from '@testing-library/react'

export function renderTheme(children: React.ReactNode) {
	return render(<ChakraProvider theme={theme}>{children}</ChakraProvider>)
}
