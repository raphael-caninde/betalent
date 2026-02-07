import type { SVGProps } from 'react';

export function RegularLock(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="25"
      viewBox="0 0 24 25"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ícone de cadeado"
      {...props}
    >
      <path
        d="M16.5 11.0776V7.32764C16.5 4.84236 14.4853 2.82764 12 2.82764C9.51472 2.82764 7.5 4.84236 7.5 7.32764V11.0776M6.75 22.3276H17.25C18.4926 22.3276 19.5 21.3203 19.5 20.0776V13.3276C19.5 12.085 18.4926 11.0776 17.25 11.0776H6.75C5.50736 11.0776 4.5 12.085 4.5 13.3276V20.0776C4.5 21.3203 5.50736 22.3276 6.75 22.3276Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
