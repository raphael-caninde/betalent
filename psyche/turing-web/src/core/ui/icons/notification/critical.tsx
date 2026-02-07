import type * as React from 'react';

export function Critical(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      fill="none"
      {...props}
    >
      <rect width={64} height={64} fill="#B90707" rx={32} />
      <path
        fill="#A8A8A8"
        stroke="#FEFEFE"
        strokeWidth={2}
        d="M23.148 23.12a.5.5 0 0 1 .628-.064l.079.064 7.436 7.493.707.713 8.147-8.147a.501.501 0 0 1 .63-.065l.078.065a.5.5 0 0 1 .064.629l-.065.078-7.439 7.434-.705.705.702.707 7.388 7.438.002.003a.5.5 0 0 1 .064.628l-.064.079a.5.5 0 0 1-.705.002l-7.384-7.44-.707-.712-8.148 8.147a.501.501 0 0 1-.629.064l-.078-.064a.501.501 0 0 1-.064-.629l.064-.078 7.44-7.435.705-.705-.702-.707-7.443-7.494-.002-.002-.064-.078a.502.502 0 0 1 0-.55l.065-.079Z"
      />
    </svg>
  );
}
