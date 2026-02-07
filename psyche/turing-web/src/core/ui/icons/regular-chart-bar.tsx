import type { SVGProps } from 'react';

export function RegularChartBar(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="32"
      height="33"
      viewBox="0 0 32 33"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ícone de gráfico de barras"
      {...props}
    >
      <path
        d="M10 19.9365V22.9365M14 16.9365V22.9365M18 13.9365V22.9365M22 10.9365V22.9365M8 27.9365H24C25.6569 27.9365 27 26.5934 27 24.9365V8.93652C27 7.27967 25.6569 5.93652 24 5.93652H8C6.34315 5.93652 5 7.27967 5 8.93652V24.9365C5 26.5934 6.34315 27.9365 8 27.9365Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
