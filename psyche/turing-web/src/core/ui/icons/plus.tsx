import type { SVGProps } from 'react';

export function Plus(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
    >
      <g filter="url(#filter0_i_17663_3850)">
        <path
          d="M14 7.99971C14 8.38337 13.6913 8.69202 13.3077 8.69202H8.69231V13.3074C8.69231 13.6896 8.38221 14 8 14C7.61779 14 7.30769 13.6911 7.30769 13.3074V8.69202H2.69231C2.3101 8.69202 2 8.38221 2 8C2 7.61894 2.3101 7.3074 2.69231 7.3074H7.30769V2.69202C7.30769 2.30981 7.61779 2 8 2C8.38221 2 8.69231 2.30981 8.69231 2.69202V7.3074H13.3077C13.6913 7.3074 14 7.61894 14 7.99971Z"
          fill="currentColor"
        />
      </g>
      <defs>
        <filter
          id="filter0_i_17663_3850"
          x="2"
          y="2"
          width="12"
          height="13"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="BackgroundImageFix"
            result="shape"
          />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="1" />
          <feGaussianBlur stdDeviation="0.65" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_17663_3850"
          />
        </filter>
      </defs>
    </svg>
  );
}
