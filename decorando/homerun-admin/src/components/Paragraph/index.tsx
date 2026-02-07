import React from 'react'

import { Colors, FontWeight } from '@models/theme.model'
import classNames from 'classnames'

export type ParagraphProps = {
	children: React.ReactNode
	weight?: FontWeight
	color?: Colors
	className?: string
}

export default function Paragraph({
	children,
	weight,
	color,
	className = '',
}: ParagraphProps) {
	return (
		<p
			className={classNames(
				weight && `font-${weight}`,
				color && `text-${color}`,
				className
			)}
		>
			{children}
		</p>
	)
}
