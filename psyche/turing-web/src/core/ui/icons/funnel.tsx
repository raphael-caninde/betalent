import type { SVGProps } from 'react';

export function Funnel(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
    >
      <title id="funnel-icon-title">icon funnel</title>
      <path
        d="M16.0001 4C19.673 4 23.2737 4.3094 26.7774 4.90355C27.4879 5.02404 28 5.64473 28 6.36536V7.75736C28 8.55301 27.6839 9.31607 27.1213 9.87868L19.8787 17.1213C19.3161 17.6839 19 18.447 19 19.2426V23.1459C19 24.2822 18.358 25.321 17.3416 25.8292L13 28V19.2426C13 18.447 12.6839 17.6839 12.1213 17.1213L4.87868 9.87868C4.31607 9.31607 4 8.55301 4 7.75736V6.36539C4 5.64477 4.5121 5.02407 5.22259 4.90359C8.72639 4.30941 12.3271 4 16.0001 4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
