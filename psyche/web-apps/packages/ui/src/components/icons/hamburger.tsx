import type { SVGProps } from 'react';

export function Hamburger(props: SVGProps<SVGSVGElement>) {
	return (
		<svg
			width="16"
			height="17"
			viewBox="0 0 16 17"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			role="img"
			aria-label="Ícone de menu"
			{...props}
		>
			<path
				d="M2.18164 3.02344H13.818"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			<path
				d="M2.18164 9.28418H13.818"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			<path
				d="M2.18164 14.8496H13.818"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	);
}
