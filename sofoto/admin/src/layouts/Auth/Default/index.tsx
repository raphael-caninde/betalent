import { Navigate, useLocation } from 'react-router-dom'

import { ToggleTheme } from '@/components/atoms'
import { AuthFooter } from '@/components/organisms/Auth'
import { useAppSelector } from '@/store/hooks'
import { Flex } from '@chakra-ui/react'

interface DefaultAuth {
	children: React.ReactNode
}

export function DefaultAuth({ children }: DefaultAuth) {
	const { state: locationState } = useLocation()

	const {
		auth: { signed },
	} = useAppSelector((state) => state)

	if (signed) {
		return (
			<Navigate
				to={(locationState as { redirect: string })?.redirect || '/dashboard'}
			/>
		)
	}

	return (
		<Flex h='max-content' alignItems='center' justifyContent='center'>
			<Flex maxW='max-content' maxH='max-content' direction='column'>
				{children}
				<AuthFooter />
			</Flex>
			<ToggleTheme />
		</Flex>
	)
}
