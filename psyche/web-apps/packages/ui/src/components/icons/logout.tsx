import type { SVGProps } from 'react';

export function Logout(props: SVGProps<SVGSVGElement>) {
	return (
		<svg
			{...props}
			width="30"
			height="30"
			viewBox="0 0 30 30"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M15 30V26.6667H26.6667V3.33333H15V0H26.6667C27.5833 0 28.3681 0.326389 29.0208 0.979167C29.6736 1.63194 30 2.41667 30 3.33333V26.6667C30 27.5833 29.6736 28.3681 29.0208 29.0208C28.3681 29.6736 27.5833 30 26.6667 30H15ZM11.6667 23.3333L9.375 20.9167L13.625 16.6667H0V13.3333H13.625L9.375 9.08333L11.6667 6.66667L20 15L11.6667 23.3333Z"
				fill="currentColor"
			/>
		</svg>
	);
}
