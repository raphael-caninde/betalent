'use client'

import styled from 'styled-components'

const Svg = styled.svg``

type SvgStyledProps = React.ComponentProps<typeof Svg>

type IconProps = SvgStyledProps & { title?: string }

export default function Icon({ title, ...props }: IconProps) {
	return (
		<Svg {...props} aria-label={title}>
			<use href={`/sprite.svg#${props.name}`} />
		</Svg>
	)
}
