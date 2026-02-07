import type { SVGProps } from 'react';

export function ArrowRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      aria-labelledby="next-arrow-title"
    >
      <title id="next-arrow-title">Next</title>
      <path
        d="M5.3333 13.8339C5.46601 13.8345 5.59338 13.7816 5.68663 13.6872L11.02 8.35388C11.2149 8.15867 11.2149 7.84243 11.02 7.64722L5.68663 2.31388C5.48963 2.13031 5.18263 2.13573 4.99222 2.32613C4.80181 2.51654 4.79639 2.82354 4.97997 3.02055L9.95997 8.00055L4.97997 12.9805C4.785 13.1758 4.785 13.492 4.97997 13.6872C5.07322 13.7816 5.20059 13.8345 5.3333 13.8339Z"
        fill="currentColor"
      />
    </svg>
  );
}
