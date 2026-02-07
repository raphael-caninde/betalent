import { Navigate, useLocation } from 'react-router-dom'

import { Sidebar } from '@/components/organisms'
import { AdminFooter, AdminNavbar } from '@/components/organisms/Admin'
import { LocalStorage } from '@/helpers'
import routes from '@/router/routes'
import { useAppSelector } from '@/store/hooks'
import { Portal, Box } from '@chakra-ui/react'

interface AdminLayoutProps {
	children: React.ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
	const location = useLocation()
	const storage = LocalStorage.instance

	const {
		auth: { signed },
	} = useAppSelector((state) => state)

	if (!signed && !storage.get('token')) {
		return <Navigate to='/entrar' state={{ redirect: location.pathname }} />
	}

	return (
		<Box>
			<Sidebar routes={routes} />
			<Box
				float='right'
				minHeight='100vh'
				height='100%'
				overflow='auto'
				position='relative'
				maxHeight='100%'
				w={{ base: '100%', xl: 'calc( 100% - 290px )' }}
				maxWidth={{ base: '100%', xl: 'calc( 100% - 290px )' }}
				transition='all 0.33s cubic-bezier(0.685, 0.0473, 0.346, 1)'
				transitionDuration='.2s, .2s, .35s'
				transitionProperty='top, bottom, width'
				transitionTimingFunction='linear, linear, ease'
			>
				<Portal>
					<Box>
						<AdminNavbar />
					</Box>
				</Portal>

				<Box
					mx='auto'
					p={{ base: '20px', md: '30px' }}
					pe='20px'
					minH='calc(100vh - 80px)'
					pt='50px'
				>
					{children}
				</Box>
				<Box>
					<AdminFooter />
				</Box>
			</Box>
		</Box>
	)
}
