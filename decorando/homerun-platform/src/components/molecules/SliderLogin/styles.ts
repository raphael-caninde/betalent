import { css } from '@styles/theme'

export const sliderStyles = {
	containerSlider: css({
		display: 'none',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		width: '50%',
		height: '100vh',
		background: '$blue20',

		'@lg': {
			display: 'flex',
		},

		'& .image-top': {
			position: 'relative',
			left: '50px',
			top: '-325px',
			zIndex: '10',
		},

		'& .image-down': {
			position: 'relative',
			right: '50px',
			top: '55px',
			zIndex: '10',
		},
	}),
	text: css({
		width: '100%',
		maxWidth: '402px',
		textAlign: 'center',
		marginTop: '75px',

		'& h5': {
			_font: 'normal',
			fontWeight: '500px',
			fontSize: '$xxxl',
			color: '$text',
			marginBottom: '19px',
		},

		'& p': {
			_font: 'normal',
			color: '$text',
			fontSize: '$xl',
			lineHeight: '21px',
			letterSpacing: '0.05em',
		},
	}),
}
