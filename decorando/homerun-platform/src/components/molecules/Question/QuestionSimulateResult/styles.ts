import { css, styled } from '@styles/theme'

export const questionStyles = {
	Container: styled('div', {
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'baseline',
		padding: '24px',
		gap: '12px',
		width: '100%',
		height: '100%',
		minHeight: '125px',
		background: '$neutral10',
		border: '1px solid $neutral50',
		borderRadius: '12px',
	}),

	containerQuestion: css({
		display: 'flex',
		flexDirection: 'row',
	}),

	headerQuestion: css({
		display: 'flex',
		justifyContent: 'space-between',
		width: '100%',
		flexDirection: 'column',
		alignItems: 'flex-end',
		'@md': {
			flexDirection: 'row',
			alignItems: 'unset',
		},
	}),

	containerDesc: css({
		display: 'flex',
		flexDirection: 'column',
		justifyContent: 'space-between',
		alignItems: 'flex-start',
		padding: '0px',
		gap: '32px',
		width: '100%',

		h6: {
			_font: 'normal',
			fontWeight: 500,
			fontSize: '$md',
			lineHeight: '21px',
			letterSpacing: '0.05em',
			color: '$neutral100',
		},
	}),

	DescriptionQuestion: styled('p', {
		width: '100%',
		overflow: 'hidden',
		display: '-webkit-box',
		'-webkit-box-orient': 'vertical',
		'-webkit-line-clamp': '1',
		whiteSpace: 'pre-wrap',

		_font: 'normal',
		fontWeight: 400,
		fontSize: '$lg',
		lineHeight: '21px',
		letterSpacing: '0.05em',
		color: '$neutral90',

		'@md': {
			maxWidth: 'calc(100% - 134.5px)',
		},

		variants: {
			open: {
				true: {
					display: 'block',
					width: '100%',
				},
			},
		},
	}),

	numberContainer: css({
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',

		width: '26px',
		height: '30px',

		background: '$neutral20',
		border: '1px solid $neutral50',
		borderRadius: '4px',

		_font: 'normal',
		fontWeight: 500,
		fontSize: ' 14px',
		lineHeight: '21px',
		letterSpacing: '0.05em',
		color: '$neutral150',
	}),

	radioGroup: css({
		display: 'flex',
		flexDirection: 'column',
		gap: '32px',
		width: '100%',
	}),

	errorSpan: css({
		width: '100%',
		maxWidth: '189px',

		display: 'flex',
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		gap: '8px',

		_font: 'normal',
		fontWeight: 400,
		fontSize: '16px',
		lineHeight: '21px',
		letterSpacing: '0.05em',

		color: '$red',

		svg: {
			width: '24px',
			height: '24px',
		},
	}),

	containerButton: css({ display: 'flex', justifyContent: 'space-between' }),

	containerActionBar: css({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		width: '100%',
		height: '100%',
		minHeight: ' 57px',
		padding: '16px',
		margin: '32px 0px',

		background: '$neutral10',
		border: '1px solid $neutral50',
		borderRadius: '12px',

		cursor: 'pointer',
	}),

	containerDeleteQuestionNotebook: css({
		display: 'flex',
		justifyContent: 'flex-end',
		button: {
			cursor: 'pointer',
		},
	}),

	ActionBar: styled('button', {
		display: 'flex',
		alignItems: 'center',
		gap: '4px',

		p: {
			_font: 'normal',
			fontWeight: 500,
			fontSize: '14px',
			lineHeight: '21px',
			letterSpacing: '0.05em',
			color: '$neutral100',
		},

		'&:hover': {
			color: '$primary',
			svg: {
				color: '$primary',
			},
			p: {
				color: '$primary',
			},
		},

		variants: {
			selected: {
				true: {
					p: {
						color: '$primary',
					},
					svg: {
						color: '$primary',
					},
				},
			},
		},
	}),

	Icon: styled('div', {
		display: 'flex',
		alignItems: 'center',

		width: '25px',
		height: '25px',
		background: '$neutral40',
		borderRadius: '6px',
		justifyContent: 'center',
		color: '$neutral100',

		svg: {
			width: '20px',
			height: '20px',
		},
	}),

	DivStatus: styled('div', {
		display: 'flex',
		alignItems: 'center',
		gap: '8px',
		color: '$yellow',

		_font: 'normal',
		fontWeight: 400,
		fontSize: '$md',
		lineHeight: '21px',
		letterSpacing: '0.05em',

		p: {
			color: '$neutral90',
		},

		'@md': {
			fontSize: '$lg',
		},

		variants: {
			status: {
				true: {
					color: '$green',
					p: {
						color: '$green',
					},
				},
				false: {
					color: '$red',
					p: {
						color: '$red',
					},
				},
			},
		},
	}),

	IconStatus: styled('div', {
		width: '24px',
		height: '24px',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		svg: {
			width: '24px',
			height: '24px',
		},
	}),

	spaceContainer: css({ marginTop: '32px' }),

	feedbackContainer: css({
		display: 'flex',
		flexDirection: 'column',
		padding: '32px',
		gap: '9px',
		marginTop: '20px',

		width: '100%',
		height: '100%',

		background: 'rgba(107, 187, 220, 0.08)',
		borderRadius: '12px',

		h5: {
			_font: 'normal',
			fontWeight: 500,
			fontSize: '16px',
			lineHeight: '21px',
			letterSpacing: '0.05em',
		},

		p: {
			_font: 'normal',
			fontWeight: 400,
			fontSize: '16px',
			lineHeight: '21px',
			letterSpacing: '0.05em',
			color: '$neutral120',
		},
	}),

	ButtonOpen: styled('button', {
		width: '24px',
		height: '24px',
		cursor: 'pointer',

		svg: {
			width: '24px',
			height: '24px',
			color: '$neutral100',
		},

		'&:hover': {
			color: '$blue20',
			svg: {
				color: '$blue20',
			},
		},

		variants: {
			open: {
				true: {
					svg: {
						color: '$blue20',
					},
				},
			},
		},
	}),
}
