import type { SVGProps } from 'react';

export function Chevron(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 25 25"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ícone de seta"
      {...props}
    >
      <path
        d="M15.0365 20.4848L8.32789 13.359C8.12279 13.1421 8.02026 12.8639 8.02026 12.5854C8.02026 12.3071 8.12284 12.0285 8.32789 11.8119L15.0365 4.68605C15.4643 4.23483 16.1762 4.21584 16.6272 4.6421C17.0814 5.06989 17.0974 5.78505 16.6711 6.23323L10.6517 12.5856L16.6711 18.9379C17.0975 19.3862 17.0813 20.0982 16.6272 20.529C16.1804 20.9536 15.4678 20.9349 15.0365 20.4848Z"
        fill="currentColor"
      />
    </svg>
  );
}
