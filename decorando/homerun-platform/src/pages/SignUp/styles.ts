import { css } from '@styles/theme'

export const signStyles = {
	background: css({
		backgroundColor: '$neutral10',
		width: '100%',
		height: '100%',
		display: 'flex',
		alignItems: 'center',
		flexDirection: 'row',
		p: {
			color: '$primary',
		},
	}),
	container: css({
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'space-between',
		width: '100%',
		padding: '24px',

		'@lg': {
			minHeight: '75%',
			maxHeight: '90%',
			width: '50%',
		},

		'& div.content': {
			width: '100%',
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'center',
			alignItems: 'center',
		},

		'& img': {
			paddingBottom: '40px',
			paddingRight: '95px',
			marginBottom: '64px',
		},

		'& .titles': {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'initial',
			gap: '16px',
			width: '100%',
			maxWidth: '432px',
			marginTop: '$6',
			marginBottom: '$6',

			h4: {
				_font: 'medium',
				fontSize: '$xxxl',
				fontWeight: '500',
				lineHeight: '19px',
				color: '$neutral100',
			},

			p: {
				_font: 'normal',
				fontSize: '$xxl',
				color: '$neutral90',
			},
		},

		form: {
			display: 'flex',
			flexDirection: 'column',
			gap: '32px',
			width: '100%',
			maxWidth: '432px',

			button: {
				marginTop: '8px',
			},
		},

		'& .acounts': {
			marginTop: '40px',

			p: {
				_font: 'normal',
				fontSize: '$xl',
				color: '$neutral90',
			},
			div: {
				display: 'flex',
				justifyContent: 'center',
				gap: '31.3px',
				marginTop: '12px',
				'& .buttons-login': {
					cursor: 'pointer',
					paddingBottom: '0px',
					paddingRight: '0px',
					marginBottom: '0px',
				},
			},
		},

		'& .link': {
			marginTop: '48px',
			_font: 'normal',
			fontSize: '$lg',
			textDecorationLine: 'underline',
			cursor: 'pointer',
			color: '$blue30',
		},

		h5: {
			_font: 'normal',
			fontSize: '$lg',
			lineHeight: '21px',
			color: '$neutral90',
			marginTop: '64px',
		},
	}),
}
