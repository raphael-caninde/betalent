import type { SVGProps } from 'react';

export const Target = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M13 3.50149C7.89141 3.36342 3.76901 7.39807 3.50004 12.5015M13 3.50149C17.9688 3.63578 21.7388 7.5378 22 12.5015M13 3.50149V1M3.50004 12.5015C3.21654 17.8806 7.61545 22.6466 13 22.5015M3.50004 12.5015H1M13 22.5015C18.2521 22.3599 22.2762 17.7482 22 12.5015M13 22.5015V25M22 12.5015H25M13 9.00149C11.067 9.00149 9.50004 10.5685 9.50004 12.5015C9.50004 14.4345 11.067 16.0015 13 16.0015C14.933 16.0015 16.5 14.4345 16.5 12.5015C16.5 10.5685 14.933 9.00149 13 9.00149Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
