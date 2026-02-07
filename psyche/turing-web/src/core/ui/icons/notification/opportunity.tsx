import type { SVGProps } from 'react';

export function Opportunity(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={64}
      height={65}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect y={0.5} width={64} height={64} rx={32} fill="#14532D" />
      <path
        d="M32 40.5v-7m0 0c.69 0 1.36-.087 2-.252m-2 .252a8.01 8.01 0 0 1-2-.252m5 9.971a16.08 16.08 0 0 1-3 .281 16.08 16.08 0 0 1-3-.28m5 3.176a19.207 19.207 0 0 1-4 0m5-5.896v-.256c0-1.31.878-2.43 2.011-3.088A9.996 9.996 0 0 0 42 28.5c0-5.523-4.477-10-10-10s-10 4.477-10 10a9.996 9.996 0 0 0 4.989 8.656c1.133.657 2.011 1.778 2.011 3.088v.256"
        stroke="#FEFEFE"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
