import type { SVGProps } from 'react';

export function RegularLogout(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ícone de logout"
      {...props}
    >
      <path
        d="M18.7145 3.85735L23.6669 3.85735C24.3236 3.85735 24.9534 4.11824 25.4178 4.58261C25.8822 5.04699 26.1431 5.67682 26.1431 6.33354L26.1431 23.6669C26.1431 24.3236 25.8822 24.9534 25.4178 25.4178C24.9534 25.8822 24.3236 26.1431 23.6669 26.1431L18.7145 26.1431"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.0479 8.80997L3.85737 15.0004L10.0479 21.1909"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.85721 15.0005L18.7144 15.0005"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
