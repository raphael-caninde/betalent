type IconProps = React.ComponentProps<'svg'>

export function LinkIcon({ ...props }: IconProps) {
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
        d="M15 17.0001C15 13.6866 17.6865 11.0001 21 11.0001H24.75C28.4775 11.0001 31.5 14.0226 31.5 17.7501C31.5 21.4776 28.4775 24.5001 24.75 24.5001H24M21 18.5001C21 21.8136 18.3135 24.5001 15 24.5001H11.25C7.5225 24.5001 4.5 21.4776 4.5 17.7501C4.5 14.0226 7.5225 11.0001 11.25 11.0001H12"
        stroke="#3A3D41"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
