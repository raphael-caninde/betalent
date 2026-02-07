type IconProps = React.ComponentProps<'svg'>

export function Calendar({ ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="30"
      height="29"
      viewBox="0 0 30 29"
      fill="none"
      {...props}
    >
      <path
        d="M8.24641 0.994263V5.49614"
        stroke="#3A3D41"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.7532 0.994263V5.49614"
        stroke="#3A3D41"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.49512 10.7484H28.5064"
        stroke="#3A3D41"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="1.49512"
        y="3.24512"
        width="27.0112"
        height="24.7603"
        rx="5.4"
        stroke="#3A3D41"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
