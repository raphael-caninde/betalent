import type { SVGProps } from 'react';

export function ArrowLeft(props: SVGProps<SVGSVGElement>) {
	return (
		<svg
			viewBox="0 0 24 25"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
			aria-labelledby="back-arrow-title"
		>
			<title id="back-arrow-title">Back</title>
			<path
				d="M15.9993 21.3348C15.8003 21.3357 15.6092 21.2564 15.4693 21.1148L7.46934 13.1148C7.17689 12.822 7.17689 12.3476 7.46934 12.0548L15.4693 4.05481C15.7648 3.77945 16.2253 3.78757 16.511 4.07319C16.7966 4.3588 16.8047 4.8193 16.5293 5.11481L9.05934 12.5848L16.5293 20.0548C16.8218 20.3476 16.8218 20.822 16.5293 21.1148C16.3895 21.2564 16.1984 21.3357 15.9993 21.3348Z"
				fill="currentColor"
			/>
		</svg>
	);
}
