import Events from './Events'
import Hero from './Hero'

import * as S from './styles'

export default function LandingPage() {
	return (
		<>
			<Hero />
			<S.BgItems1
				src='/images/Home/BGItens.png'
				alt='bgItems'
				width={122}
				height={102}
			/>
			<S.BgItems2
				src='/images/Home/BGItens.png'
				alt='bgItems2'
				width={122}
				height={102}
			/>
			<S.BgItems3
				src='/images/Home/BGItens.png'
				alt='bgItems3'
				width={122}
				height={102}
			/>
			<Events />
			<S.BgItems4
				src='/images/Home/BGItens.png'
				alt='bgItems4'
				width={122}
				height={102}
			/>
		</>
	)
}
