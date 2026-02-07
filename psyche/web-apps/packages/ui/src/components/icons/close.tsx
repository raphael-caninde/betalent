import type { SVGProps } from 'react';

export function Close(props: SVGProps<SVGSVGElement>) {
	return (
		<svg
			width="12"
			height="12"
			viewBox="0 0 12 12"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			role="img"
			aria-label="Ícone de fechar"
			{...props}
		>
			<path
				d="M9.95972 1.34831L5.8873 6.00043M1.81488 10.6526L5.8873 6.00043M5.8873 6.00043L0.847504 1.58864M5.8873 6.00043L10.9271 10.4122"
				stroke="currentColor"
				strokeWidth="1.5457"
				strokeLinecap="round"
			/>
		</svg>
	);
}
