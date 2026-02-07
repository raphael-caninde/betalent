type IconProps = React.ComponentProps<'svg'>

export function FileIcon({ ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="36"
      height="37"
      viewBox="0 0 36 37"
      fill="none"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.499 32H25.499C27.9843 32 29.999 29.9853 29.999 27.5V13.0575C29.999 11.864 29.5249 10.7194 28.681 9.87553L25.1235 6.31802C24.2796 5.47411 23.135 5 21.9415 5H10.499C8.01374 5 5.99902 7.01472 5.99902 9.5V27.5C5.99902 29.9853 8.01374 32 10.499 32Z"
        stroke="#3A3D41"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29.999 13.25H24.749C23.0922 13.25 21.749 11.9069 21.749 10.25V5"
        stroke="#3A3D41"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
