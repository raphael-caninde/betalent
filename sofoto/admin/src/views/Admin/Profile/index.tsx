import banner from '@/assets/img/profile/banner.png'
import { useAppSelector } from '@/store/hooks'
import { Box, Grid } from '@chakra-ui/react'

import Banner from './components/Banner'

export default function Profile() {
	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Grid
				templateColumns={{
					base: '1fr',
					lg: '1.34fr 1fr 1.62fr',
				}}
				templateRows={{
					base: '1fr',
				}}
				gap={{ base: '20px', xl: '20px' }}
			>
				<Banner
					gridColumn='span 3'
					banner={banner}
					avatar={_user.profilePicture || undefined}
					name={_user.name}
					uploads={_user.uploads}
					sells={_user.sells}
				/>
			</Grid>
		</Box>
	)
}
