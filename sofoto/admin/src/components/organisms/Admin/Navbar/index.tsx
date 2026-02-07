import { useLocation, Link as RouterLink } from 'react-router-dom'

import { getNavigationName } from '@/helpers'
import { useNavigationName } from '@/hooks'
import routes from '@/router/routes'
import { useAppSelector } from '@/store/hooks'
import { ChevronRightIcon } from '@chakra-ui/icons'
import {
	Box,
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	Flex,
	Skeleton,
	Text,
	useColorModeValue,
} from '@chakra-ui/react'
import useBreadcrumbs from 'use-react-router-breadcrumbs'

import AdminNavbarLinks from '../NavbarLinks'

export default function AdminNavbar() {
	const location = useLocation()
	const { navigation } = useAppSelector((state) => state)

	const breadcrumbItens = useBreadcrumbs(routes).filter(
		(b) => b.match.pathname !== '/'
	)
	const currentPage = breadcrumbItens.find(
		({ match }) => match.pathname === location.pathname
	)

	const navigationName = useNavigationName()
	const currentRoute = currentPage?.match?.route as
		| CustomBreadcrumbsRoute
		| undefined

	const brandText =
		navigationName || currentRoute?.name || currentPage?.breadcrumb

	const styles = {
		mainText: useColorModeValue('navy.700', 'white'),
		linkText: useColorModeValue('gray.700', 'white'),
		activeLinkText: useColorModeValue('navy.300', 'navy.300'),
		navbarPosition: 'fixed' as const,
		navbarFilter: 'none',
		navbarBackdrop: 'blur(20px)',
		navbarShadow: 'none',
		navbarBg: useColorModeValue(
			'rgba(244, 247, 254, 0.2)',
			'rgba(11,20,55,0.5)'
		),
		navbarBorder: 'transparent',
		secondaryMargin: '0px',
		paddingX: '15px',
		gap: '0px',
	}

	return (
		<Box
			position={styles.navbarPosition}
			boxShadow={styles.navbarShadow}
			bg={styles.navbarBg}
			borderColor={styles.navbarBorder}
			filter={styles.navbarFilter}
			backdropFilter={styles.navbarBackdrop}
			backgroundPosition='center'
			backgroundSize='cover'
			borderRadius='16px'
			borderWidth='1.5px'
			borderStyle='solid'
			transitionDelay='0s, 0s, 0s, 0s'
			transitionDuration=' 0.25s, 0.25s, 0.25s, 0s'
			transition-property='box-shadow, background-color, filter, border'
			transitionTimingFunction='linear, linear, linear, linear'
			alignItems={{ xl: 'center' }}
			display='flex'
			minH='75px'
			justifyContent={{ xl: 'center' }}
			lineHeight='25.6px'
			mx='auto'
			mt={styles.secondaryMargin}
			zIndex='sticky'
			pb='8px'
			right={{ base: '12px', md: '30px', lg: '30px', xl: '30px' }}
			px={{
				sm: styles.paddingX,
				md: '10px',
			}}
			ps={{
				xl: '12px',
			}}
			pt='8px'
			top={{ base: '12px', md: '16px', xl: '18px' }}
			w={{
				base: 'calc(100vw - 6%)',
				md: 'calc(100vw - 8%)',
				lg: 'calc(100vw - 6%)',
				xl: 'calc(100vw - 350px)',
				'2xl': 'calc(100vw - 365px)',
			}}
		>
			<Flex
				w='100%'
				flexDirection={{
					sm: 'column',
					md: 'row',
				}}
				alignItems={{ xl: 'center' }}
				mb={styles.gap}
			>
				<Skeleton w='full' mr='16px' isLoaded={!navigation.loading}>
					<Box mb={{ sm: '8px', md: '0px' }}>
						<Breadcrumb
							mb='5px'
							separator={<ChevronRightIcon color='gray.500' />}
						>
							{breadcrumbItens.map(({ match, breadcrumb }) => {
								const isCurrent = match.pathname === location.pathname
								const currentNavigationName = getNavigationName({
									pages: navigation.pagesName,
									path: match.pathname,
								})

								return (
									<BreadcrumbItem fontSize='sm' key={match.pathname}>
										<BreadcrumbLink
											to={match.pathname}
											color={
												isCurrent ? styles.activeLinkText : styles.linkText
											}
											as={RouterLink}
										>
											{(() => {
												if (isCurrent) {
													return brandText
												}

												if (currentNavigationName) {
													return currentNavigationName
												}

												if (match?.route) {
													const route = match?.route as CustomBreadcrumbsRoute

													return route?.name
												}

												return breadcrumb
											})()}
										</BreadcrumbLink>
									</BreadcrumbItem>
								)
							})}
						</Breadcrumb>

						{!navigationName && (
							<Text
								color={styles.mainText}
								bg='inherit'
								borderRadius='inherit'
								fontWeight='bold'
								fontSize='34px'
								_hover={{ color: { mainText: styles.mainText } }}
								_active={{
									bg: 'inherit',
									transform: 'none',
									borderColor: 'transparent',
								}}
								_focus={{
									boxShadow: 'none',
								}}
							>
								{brandText}
							</Text>
						)}
					</Box>
				</Skeleton>

				<Box ms='auto' w={{ sm: '100%', md: 'unset' }}>
					<AdminNavbarLinks />
				</Box>
			</Flex>
		</Box>
	)
}
