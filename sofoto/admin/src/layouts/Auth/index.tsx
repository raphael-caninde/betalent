import React from 'react'

import { Box, useColorModeValue } from '@chakra-ui/react'

interface AuthLayoutProps {
	children: React.ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
	const authBg = useColorModeValue('white', 'navy.900')

	document.documentElement.dir = 'ltr'

	return (
		<Box>
			<Box
				bg={authBg}
				float='right'
				minHeight='100vh'
				height='100%'
				position='relative'
				w='100%'
				transition='all 0.33s cubic-bezier(0.685, 0.0473, 0.346, 1)'
				transitionDuration='.2s, .2s, .35s'
				transitionProperty='top, bottom, width'
				transitionTimingFunction='linear, linear, ease'
			>
				{children}
			</Box>
		</Box>
	)
}
