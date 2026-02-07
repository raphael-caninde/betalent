import { watermarkRepository } from '@/repositories'
import { useAppSelector } from '@/store/hooks'
import { Box, Grid } from '@chakra-ui/react'

import AccessToken from './components/AccessToken'
import ImageBanner from './components/ImageBanner'
import ImageWaterMark from './components/ImageWaterMark'
import TeamLogo from './components/TeamLogo'

export default function Settings() {
	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	const { data } = watermarkRepository.useListWaterMarkQuery({
		teamId: _user.team.id,
	})

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Grid
				templateColumns={{
					base: '1fr',
					lg: '1fr 1fr',
				}}
				templateRows={{
					base: '1fr',
				}}
				gap={{ base: '20px', xl: '20px' }}
			>
				<AccessToken gridColumn='span 3' />
				<ImageWaterMark gridColumn='span 1' imageSrc={data?.horizontal.link} />
				<ImageWaterMark
					gridColumn='span 1'
					vertical
					imageSrc={data?.vertical.link}
				/>
				<ImageBanner gridColumn='span 3' />
				<TeamLogo gridColumn='span 3' />
			</Grid>
		</Box>
	)
}
