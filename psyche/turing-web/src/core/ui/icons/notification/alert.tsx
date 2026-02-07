import type * as React from 'react';

export function Alert(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect width={64} height={64} rx={32} fill="#EAB308" />
      <path
        d="M32 28v5m-12.405 4.501c-1.153 2 .29 4.5 2.599 4.5h19.612c2.308 0 3.752-2.5 2.598-4.5l-9.806-16.996c-1.154-2.001-4.042-2.001-5.197 0L19.595 37.5zm12.405-.5h.01v.01H32V37z"
        stroke="#FEFEFE"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
