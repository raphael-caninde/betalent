import type { SVGProps } from 'react';

export function Question(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      viewBox="0 0 21 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8.37891 5.51884C9.55048 4.49372 11.45 4.49372 12.6215 5.51884C13.7931 6.54397 13.7931 8.20603 12.6215 9.23116C12.4176 9.40958 12.1917 9.55695 11.9513 9.67326C11.2056 10.0341 10.5002 10.6716 10.5002 11.5V12.25M19.5 10C19.5 14.9706 15.4706 19 10.5 19C5.52944 19 1.5 14.9706 1.5 10C1.5 5.02944 5.52944 1 10.5 1C15.4706 1 19.5 5.02944 19.5 10ZM10.5 15.25H10.5075V15.2575H10.5V15.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
