import { css, styled } from '@styles/theme'

export const ContainerTitle = styled('div', {
	display: 'flex',
	gap: '16px',
	alignItems: 'center',
})

export const ContainerDesc = styled('div', {
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'space-between',
	alignItems: 'flex-start',
	padding: '0px',
	gap: '32px',

	h6: {
		_font: 'normal',
		fontWeight: 500,
		fontSize: ' 16px',
		lineHeight: '21px',
		letterSpacing: '0.05em',
		color: '$primary',
	},

	p: {
		_font: 'normal',
		fontWeight: 400,
		fontSize: '16px',
		lineHeight: '21px',
		letterSpacing: '0.05em',
		color: '$neutral150',
	},
	variants: {
		fontSize: {
			'8': {
				p: {
					fontSize: '$sm2',
				},
				h6: {
					fontSize: '$sm2',
				},
				span: {
					fontSize: '$sm2 !important',
				},
			},
			'10': {
				p: {
					fontSize: '$sm',
				},
				h6: {
					fontSize: '$sm',
				},
				span: {
					fontSize: '$sm !important',
				},
			},
			'12': {
				p: {
					fontSize: '$p',
				},
				h6: {
					fontSize: '$p',
				},
				span: {
					fontSize: '$p !important',
				},
			},
			'14': {
				p: {
					fontSize: '$md',
				},
				h6: {
					fontSize: '$md',
				},
				span: {
					fontSize: '$md !important',
				},
			},
			'16': {
				p: {
					fontSize: '$lg',
				},
				h6: {
					fontSize: '$lg',
				},
				span: {
					fontSize: '$lg !important',
				},
			},
			'18': {
				p: {
					fontSize: '$xl',
				},
				h6: {
					fontSize: '$xl',
				},
				span: {
					fontSize: '$xl !important',
				},
			},
			'20': {
				p: {
					fontSize: '$xxl',
				},
				h6: {
					fontSize: '$xxl',
				},
				span: {
					fontSize: '$xxl !important',
				},
			},
			'22': {
				p: {
					fontSize: '$xxll',
				},
				h6: {
					fontSize: '$xxll',
				},
				span: {
					fontSize: '$xxll !important',
				},
			},
			'24': {
				p: {
					fontSize: '$xxxl',
				},
				h6: {
					fontSize: '$xxxl',
				},
				span: {
					fontSize: '$xxxl !important',
				},
			},
		},
	},
})

export const questionStyles = {
	container: css({}),

	containerQuestion: css({
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'baseline',
		padding: '16px',
		gap: '16px',
		width: '100%',
		height: '100%',
		minHeight: '148px',
		background: '$neutral10',
		border: '1px solid $neutral50',
		borderRadius: '12px',
	}),

	numberContainer: css({
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',

		minWidth: '26px',
		height: '30px',

		background: '$neutral20',
		border: '1px solid $neutral50',
		borderRadius: '4px',

		_font: 'medium',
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
		margin: '32px 0px',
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

		color: '$neutral80',

		svg: {
			width: '24px',
			height: '24px',
		},
	}),

	hitSpan: css({
		width: '100%',
		maxWidth: '210px',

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

		color: '$blue20',

		svg: {
			width: '24px',
			height: '24px',
		},
	}),

	deleteSpan: css({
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

	containerButtonMobile: css({
		display: 'flex',
		justifyContent: 'space-between',
		flexDirection: 'column',
	}),

	containerActionBar: css({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		flexWrap: 'wrap',
		gap: '17px',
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
		marginTop: '15px',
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

	feedbackContainer: css({
		display: 'flex',
		flexDirection: 'column',
		padding: '32px',
		gap: '9px',
		margin: '59px 0px',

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
}
