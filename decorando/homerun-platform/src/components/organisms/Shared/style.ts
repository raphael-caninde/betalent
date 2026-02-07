import { css } from '@styles/theme'

export const NotebooksStyles = {
	container: css({
		background: '$neutral30',
		width: '100%',
		padding: '24px',

		'@sm': {
			padding: '8px 64px',
		},
	}),
	titleIndex: css({
		display: 'flex',
		justifyContent: 'space-between',
		flexDirection: 'column',
		marginTop: '40px',
		marginBottom: '41px',

		div: {
			display: 'flex',
			gap: '5px',
			marginTop: '10px',
			flexDirection: 'column-reverse',
		},

		'@md': {
			flexDirection: 'row',

			div: {
				display: 'flex',
				gap: '28px',
				marginTop: '0px',
				flexDirection: 'row',
			},
		},
	}),
}
