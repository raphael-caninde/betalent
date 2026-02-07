import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { useSyncTheme } from '@/hooks'
import { AdminLayout, AuthLayout } from '@/layouts'
import { UserRoles } from '@/models/auth.model'
import {
	authRepository,
	filtersRepository,
	orderRepository,
	teamRepository,
	userRepository,
} from '@/repositories'
import { sessionService, userService } from '@/services'
import { authCreators } from '@/store/ducks/auth'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'

import routes from './routes'

const blockedRoutes = ['/sair']

type PrivateRouteProps = {
	children: React.ReactElement | null
	roles: Array<UserRoles> | undefined
}

function Logout() {
	const dispatch = useAppDispatch()

	dispatch(authCreators.logout())
	dispatch(orderRepository.util.resetApiState())
	dispatch(authRepository.util.resetApiState())
	dispatch(userRepository.util.resetApiState())
	dispatch(teamRepository.util.resetApiState())
	dispatch(filtersRepository.util.resetApiState())

	return <Navigate to='/entrar' />
}

function PrivateRoute({ children, roles }: PrivateRouteProps) {
	const {
		auth: { signed, user },
	} = useAppSelector((state) => state)

	const location = useLocation()

	if (roles && user) {
		let hasPermission = false

		if (roles.includes(user.role)) {
			hasPermission = true
		}

		if (!hasPermission) {
			return <Navigate to='/perfil' />
		}
	}

	return signed ? (
		children
	) : (
		<Navigate to='/login' state={{ redirect: location.pathname }} />
	)
}

export default function AppRoutes() {
	const { auth } = useAppSelector((state) => state)

	const location = useLocation()

	sessionService.restoreSession()
	const { isLoading: loadingProfile } = userService.getProfile()

	const isSyncing = useSyncTheme()

	if (
		isSyncing ||
		loadingProfile ||
		(auth.signed && !auth.user && !blockedRoutes.includes(location.pathname))
	) {
		return <Loading />
	}

	return (
		<Routes location={location} key={location.pathname}>
			{routes.map((route) => {
				const Layout = route.layout === 'admin' ? AdminLayout : AuthLayout

				return (
					<Route
						key={route.path}
						path={route.path}
						element={
							<Layout>
								{route.layout === 'admin' ? (
									<PrivateRoute roles={route.roles}>
										<route.component />
									</PrivateRoute>
								) : (
									<route.component />
								)}
							</Layout>
						}
					/>
				)
			})}

			<Route path='/sair' element={<Logout />} />
			<Route path='*' element={<Navigate to='/dashboard' />} />
		</Routes>
	)
}
