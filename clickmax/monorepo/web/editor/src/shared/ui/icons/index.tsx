type IconProps = React.ComponentProps<'svg'>

export function Hamburger({
  className,
  width = 25,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 25 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path d="M3.97656 5H21.9766" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M3.97656 12H21.9766"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.97656 19H21.9766"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Desktop({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.4315 17.002H5.56817C4.14757 17.002 2.99609 15.8506 2.99609 14.43V5.56829C2.99609 4.1477 4.14757 2.99622 5.56817 2.99622H18.4305C19.8521 2.99622 21.0036 4.1477 21.0036 5.56829V14.429C21.0036 15.8506 19.8521 17.002 18.4315 17.002Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.0001 17.0021L14.5003 21.0037"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.99836 17.0021L9.49815 21.0037"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.14062 21.0037H15.8578"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Mobile({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <rect
        x="5.00195"
        y="3.00122"
        width="14.0058"
        height="18.0075"
        rx="2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.50391 18.5077H14.506"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Filter({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path d="M18 5H21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 5H14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 12H21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 12H6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 19H21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 19H14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M17.4142 3.58579C18.1953 4.36684 18.1953 5.63317 17.4142 6.41422C16.6332 7.19527 15.3668 7.19527 14.5858 6.41422C13.8047 5.63317 13.8047 4.36684 14.5858 3.58579C15.3668 2.80474 16.6332 2.80474 17.4142 3.58579"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.41422 10.5858C10.1953 11.3668 10.1953 12.6332 9.41422 13.4142C8.63317 14.1953 7.36684 14.1953 6.58579 13.4142C5.80474 12.6332 5.80474 11.3668 6.58579 10.5858C7.36684 9.80474 8.63317 9.80474 9.41422 10.5858"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.4142 17.5858C18.1953 18.3668 18.1953 19.6332 17.4142 20.4142C16.6332 21.1953 15.3668 21.1953 14.5858 20.4142C13.8047 19.6332 13.8047 18.3668 14.5858 17.5858C15.3668 16.8047 16.6332 16.8047 17.4142 17.5858"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Settings({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.89934 15.647L5.29734 15.861C6.32934 16.019 7.06634 16.943 6.99034 17.984L6.88734 19.395C6.85734 19.806 7.08134 20.193 7.45234 20.372L8.48634 20.87C8.85734 21.049 9.30034 20.982 9.60334 20.703L10.6423 19.743C11.4083 19.035 12.5903 19.035 13.3573 19.743L14.3963 20.703C14.6993 20.983 15.1413 21.049 15.5133 20.87L16.5493 20.371C16.9193 20.193 17.1423 19.807 17.1123 19.397L17.0093 17.984C16.9333 16.943 17.6703 16.019 18.7023 15.861L20.1003 15.647C20.5073 15.585 20.8353 15.28 20.9273 14.878L21.1823 13.76C21.2743 13.358 21.1113 12.941 20.7713 12.709L19.6043 11.91C18.7433 11.32 18.4803 10.168 19.0003 9.26302L19.7053 8.03702C19.9103 7.68002 19.8763 7.23302 19.6193 6.91102L18.9043 6.01402C18.6473 5.69202 18.2193 5.55902 17.8253 5.68002L16.4733 6.09402C15.4743 6.40002 14.4093 5.88702 14.0253 4.91602L13.5073 3.60302C13.3553 3.21902 12.9843 2.96702 12.5713 2.96802L11.4253 2.97102C11.0123 2.97202 10.6423 3.22602 10.4923 3.61102L9.98734 4.90902C9.60734 5.88602 8.53734 6.40302 7.53534 6.09502L6.12734 5.66302C5.73234 5.54102 5.30234 5.67502 5.04534 5.99902L4.33534 6.89702C4.07834 7.22202 4.04734 7.67002 4.25634 8.02702L4.97734 9.25602C5.50834 10.162 5.24834 11.325 4.38234 11.918L3.22934 12.708C2.88934 12.941 2.72634 13.358 2.81834 13.759L3.07334 14.877C3.16434 15.28 3.49234 15.585 3.89934 15.647V15.647Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.9146 10.084C14.9726 11.142 14.9726 12.858 13.9146 13.916C12.8566 14.974 11.1406 14.974 10.0826 13.916C9.02456 12.858 9.02456 11.142 10.0826 10.084C11.1406 9.02603 12.8566 9.02603 13.9146 10.084"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SettingsEdit({
  className,
  width = 25,
  height = 24,
  fill = 'none',
  stroke = '#494B4F',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 26 24"
      fill={fill}
      className={className}
      stroke={stroke}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.31827 15.6185L16.9498 5.2925C17.3513 4.9025 18.003 4.9025 18.4046 5.2925L20.1302 6.9685C20.5317 7.3585 20.5317 7.9915 20.1302 8.3815L9.49763 18.7065C9.3051 18.8945 9.04358 18.9995 8.77074 18.9995H6.0166V16.3245C6.0166 16.0595 6.12471 15.8055 6.31827 15.6185Z"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.0264 7.15625L18.2078 10.2463"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Undo({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path d="M8 5L5 8L8 11" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M5 8H14C17.314 8 20 10.462 20 13.5V13.5C20 16.538 17.314 19 14 19H6"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Redo({ className, width = 24, height = 28, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 28"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M16 6.125L19 9.5L16 12.875"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 9.5L10 9.5C6.686 9.5 4 12.2697 4 15.6875V15.6875C4 19.1053 6.686 21.875 10 21.875H18"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function EyeVisible({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.11775 12.467C2.96075 12.176 2.96075 11.823 3.11775 11.532C5.00975 8.033 8.50475 5 11.9998 5C15.4948 5 18.9898 8.033 20.8818 11.533C21.0388 11.824 21.0388 12.177 20.8818 12.468C18.9898 15.967 15.4948 19 11.9998 19C8.50475 19 5.00975 15.967 3.11775 12.467Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.1213 9.87868C15.2929 11.0502 15.2929 12.9497 14.1213 14.1213C12.9497 15.2929 11.0502 15.2929 9.87868 14.1213C8.70711 12.9497 8.70711 11.0502 9.87868 9.87868C11.0502 8.70711 12.9497 8.70711 14.1213 9.87868"
        strokeWidth="1.4286"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ArrowLeft({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path d="M5 12L19 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 7L5 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 17L5 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ArrowDown({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M12 5L12 19M12 19L19 12M12 19L5 12"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CopyDuplicate({
  className,
  width = 25,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 25 24"
      fill={fill}
      className={className}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15.6046 19.3974V10.8568C15.6046 10.432 15.4309 10.0246 15.1215 9.72433L12.7916 7.46138C12.4824 7.16091 12.063 6.99219 11.6256 6.99219H5.92244C5.01226 6.99219 4.27441 7.70883 4.27441 8.59285V19.3974C4.27441 20.2814 5.01226 20.998 5.92244 20.998H13.9566C14.8667 20.998 15.6046 20.2814 15.6046 19.3974V19.3974Z"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.6039 16.998H19.106C20.0161 16.998 20.754 16.2814 20.754 15.3974V4.99302C20.754 3.88799 19.8317 2.99219 18.694 2.99219H11.0719C10.1617 2.99219 9.42383 3.70883 9.42383 4.59285V6.99385"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.6044 10.9939H12.3084C11.8533 10.9939 11.4844 10.6355 11.4844 10.1935V6.99219"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Trash({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M18 6V18.75C18 19.993 16.973 21 15.731 21H8.231C6.988 21 6 19.993 6 18.75V6"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M19.5 6H4.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 3H14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 10V17" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 17V10" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Loupe({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M15.7138 7.36113C18.1647 9.97546 18.1647 14.2141 15.7138 16.8284C13.2629 19.4428 9.28913 19.4428 6.8382 16.8284C4.38727 14.2141 4.38727 9.97546 6.8382 7.36113C9.28913 4.74681 13.2629 4.74681 15.7138 7.36113"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 20.3336L15.71 16.8242"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PlusCircle({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path d="M12 8V16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 12H8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 21V21C7.029 21 3 16.971 3 12V12C3 7.029 7.029 3 12 3V3C16.971 3 21 7.029 21 12V12C21 16.971 16.971 21 12 21Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Code({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M13.7797 4L10.2197 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M18 8L22 12L18 16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 16L2 12L6 8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function EyeHidden({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M12.0001 19C11.1581 19 10.3151 18.822 9.49609 18.505"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.882 12.468C18.99 15.967 15.495 19 12 19"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.0791 8.92099C19.7701 9.72999 20.3841 10.612 20.8821 11.533C21.0391 11.824 21.0391 12.177 20.8821 12.468"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5 19L19 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M9.77309 14.227C8.54309 12.997 8.54309 11.002 9.77309 9.77199C11.0031 8.54199 12.9981 8.54199 14.2281 9.77199"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.0437 6.956C15.4967 5.759 13.7478 5 11.9998 5C8.50475 5 5.00975 8.033 3.11775 11.533C2.96075 11.824 2.96075 12.177 3.11775 12.468C4.06375 14.217 5.40975 15.849 6.95575 17.045"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MobileAndDesktop({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M8.49836 16.0016L7.99815 20.0033"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.0036 9.99916V5.42526C20.0036 4.08375 18.9161 2.99625 17.5746 2.99625H4.99737C3.65586 2.99625 2.56836 4.08375 2.56836 5.42526V13.5727C2.56836 14.9142 3.65586 16.0017 4.99737 16.0017H13.0007"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.49805 20.0033H13.0008"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="13.001"
        y="9.99918"
        width="8.91271"
        height="12.005"
        rx="1.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.4111 19.7532H18.412"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ChevronDown({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path d="M8 10L12 14L16 10" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Clock({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M20.9357 13.4326C20.174 17.9519 16.1374 21.1767 11.5615 20.9217C6.98553 20.6668 3.3322 17.0134 3.07723 12.4375C2.82226 7.86155 6.04712 3.82497 10.5664 3.06323"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.4995 8.79761C20.6967 9.32742 20.8431 9.87477 20.9367 10.4323"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.0049 6.19462C18.644 5.75767 18.2424 5.35603 17.8054 4.99512"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.2023 3.5014C14.6726 3.30375 14.1252 3.15703 13.5676 3.06322"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.0017 12.3912H11.6088V6.99792"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Save({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.1639 3H5.00689C3.89689 3 2.99889 3.904 3.00689 5.015L3.11089 19.015C3.11889 20.114 4.01189 21 5.11089 21H18.9919C20.0969 21 20.9919 20.105 20.9919 19V7.828C20.9919 7.298 20.7809 6.789 20.4059 6.414L17.5779 3.586C17.2029 3.211 16.6949 3 16.1639 3Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.9932 3V6.909C15.9932 7.461 15.5452 7.909 14.9932 7.909H8.99316C8.44116 7.909 7.99316 7.461 7.99316 6.909V3"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 21V13.286C7 12.576 7.576 12 8.286 12H15.715C16.424 12 17 12.576 17 13.286V21"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DragIndicator({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill={fill}
      {...props}
      className={className}
    >
      <g clipPath="url(#clip0_3763_57904)">
        <path
          d="M9.16659 14.9997C9.16659 15.9163 8.41659 16.6663 7.49992 16.6663C6.58325 16.6663 5.83325 15.9163 5.83325 14.9997C5.83325 14.083 6.58325 13.333 7.49992 13.333C8.41659 13.333 9.16659 14.083 9.16659 14.9997ZM7.49992 8.33301C6.58325 8.33301 5.83325 9.08301 5.83325 9.99967C5.83325 10.9163 6.58325 11.6663 7.49992 11.6663C8.41659 11.6663 9.16659 10.9163 9.16659 9.99967C9.16659 9.08301 8.41659 8.33301 7.49992 8.33301ZM7.49992 3.33301C6.58325 3.33301 5.83325 4.08301 5.83325 4.99967C5.83325 5.91634 6.58325 6.66634 7.49992 6.66634C8.41659 6.66634 9.16659 5.91634 9.16659 4.99967C9.16659 4.08301 8.41659 3.33301 7.49992 3.33301ZM12.4999 6.66634C13.4166 6.66634 14.1666 5.91634 14.1666 4.99967C14.1666 4.08301 13.4166 3.33301 12.4999 3.33301C11.5833 3.33301 10.8333 4.08301 10.8333 4.99967C10.8333 5.91634 11.5833 6.66634 12.4999 6.66634ZM12.4999 8.33301C11.5833 8.33301 10.8333 9.08301 10.8333 9.99967C10.8333 10.9163 11.5833 11.6663 12.4999 11.6663C13.4166 11.6663 14.1666 10.9163 14.1666 9.99967C14.1666 9.08301 13.4166 8.33301 12.4999 8.33301ZM12.4999 13.333C11.5833 13.333 10.8333 14.083 10.8333 14.9997C10.8333 15.9163 11.5833 16.6663 12.4999 16.6663C13.4166 16.6663 14.1666 15.9163 14.1666 14.9997C14.1666 14.083 13.4166 13.333 12.4999 13.333Z"
          fill="#7A8696"
        />
      </g>
      <defs>
        <clipPath id="clip0_3763_57904">
          <rect width="20" height="20" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function DragIndicator2({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M3 8.5H21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 15.5H21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <clipPath id="clip0_3763_57904">
          <rect width="20" height="20" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Delete({
  className,
  width = 32,
  height = 32,
  stroke = '#323232',
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 32 32"
      fill={fill}
      stroke={stroke}
      {...props}
      className={className}
    >
      <path
        d="M10.6665 10.667L21.3332 21.3337"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.3332 10.667L10.6665 21.3337"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Check({
  className,
  width = 13,
  height = 13,
  stroke = '#fff',
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 13 13" fill={fill} stroke={stroke} {...props}>
      <mask
        id="mask0_3435_28122"
        style={{ maskType: 'luminance' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="13"
        height="13"
      >
        <rect x="0.5" y="0.5" width="12" height="12" fill="white" />
      </mask>
      <g mask="url(#mask0_3435_28122)">
        <path
          d="M4.09766 6.49922L5.89766 8.29922L9.49766 4.69922"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

export function Layers({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  stroke = '#494B4F',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={stroke}
      {...props}
      className={className}
    >
      <path
        d="M21 16.9805L11.99 21.0005"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.99 21.0005L3 16.9805"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M21 12L11.99 16.02" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.99 16.02L3 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3 7.024L11.987 11.049L21 7.024L12.013 3L3 7.024Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Pages({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  stroke = '#494B4F',
  ...props
}: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} stroke={stroke} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19 21H5C3.89543 21 3 20.1046 3 19V11C3 9.89543 3.89543 9 5 9H19C20.1046 9 21 9.89543 21 11V19C21 20.1046 20.1046 21 19 21Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 9.27022V8C3.99985 7.46952 4.21052 6.96073 4.58563 6.58563C4.96073 6.21052 5.46952 5.99985 6 6H18C18.5305 5.99985 19.0393 6.21052 19.4144 6.58563C19.7895 6.96073 20.0001 7.46952 20 8V9.27022"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.73438 6V5C5.73423 4.46952 5.9449 3.96073 6.32 3.58563C6.6951 3.21052 7.2039 2.99985 7.73438 3H16.2684C16.7989 2.99985 17.3076 3.21052 17.6827 3.58563C18.0579 3.96073 18.2685 4.46952 18.2684 5V6"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3 14H21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11.0049 11.5028L10.9999 11.5078L11.0049 11.5128L11.0099 11.5078L11.0049 11.5028"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.00488 11.5028L5.99988 11.5078L6.00488 11.5128L6.00988 11.5078L6.00488 11.5028"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.50488 11.5028L8.49988 11.5078L8.50488 11.5128L8.50988 11.5078L8.50488 11.5028"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Popupicon({ width = 20, height = 20, fill, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      {...props}
    >
      <path
        d="M17.5 4.16667V3.33333C17.5 2.87333 17.1267 2.5 16.6667 2.5H15.8333"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 12.5V13.3333C17.5 13.7933 17.1267 14.1667 16.6667 14.1667H15.8333"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83334 4.16667V3.33333C5.83334 2.87333 6.20668 2.5 6.66668 2.5H7.50001"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.8333 2.49998H12.5"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17.5 9.16667V7.5" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.6667 17.5H4.16667C3.24583 17.5 2.5 16.7542 2.5 15.8334V8.33335C2.5 7.41252 3.24583 6.66669 4.16667 6.66669H11.6667C12.5875 6.66669 13.3333 7.41252 13.3333 8.33335V15.8334C13.3333 16.7542 12.5875 17.5 11.6667 17.5Z"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 12.0834H5.83334"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Close({ width = 24, height = 24, fill, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z"
        fill="#363940"
      />
    </svg>
  )
}

export function RoundedLayers({
  className,
  width = 20,
  height = 20,
  fill = 'none',
  stroke = '#494B4F',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill={fill}
      stroke={stroke}
      {...props}
      className={className}
    >
      <rect
        x="2.49658"
        y="2.49707"
        width="15.0062"
        height="15.0062"
        rx="4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.8313 2.49707H13.3344V10.9265C13.3344 12.2566 12.2561 13.3349 10.926 13.3349H2.49658V5.83179C2.49658 3.99008 3.98959 2.49707 5.8313 2.49707Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.8313 2.49707H9.16603V7.68441C9.16603 8.50296 8.50247 9.16651 7.68393 9.16651H2.49658V5.83179C2.49658 3.99008 3.98959 2.49707 5.8313 2.49707Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BorderTop({
  className,
  width = 25,
  height = 24,
  fill = 'none',

  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 25 24"
      width={width}
      height={height}
      fill={fill}
      {...props}
      className={className}
    >
      <path
        d="M16.55 12C16.55 11.972 16.528 11.95 16.5 11.95C16.472 11.95 16.45 11.972 16.45 12C16.45 12.028 16.472 12.05 16.5 12.05C16.528 12.05 16.55 12.028 16.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.55 12C8.55 11.972 8.528 11.95 8.5 11.95C8.472 11.95 8.45 11.972 8.45 12C8.45 12.028 8.472 12.05 8.5 12.05C8.528 12.05 8.55 12.028 8.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.55 12C12.55 11.972 12.528 11.95 12.5 11.95C12.472 11.95 12.45 11.972 12.45 12C12.45 12.028 12.472 12.05 12.5 12.05C12.528 12.05 12.55 12.028 12.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 16.05C12.528 16.05 12.55 16.028 12.55 16C12.55 15.972 12.528 15.95 12.5 15.95C12.472 15.95 12.45 15.972 12.45 16C12.45 16.028 12.472 16.05 12.5 16.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.55 20C12.55 19.972 12.528 19.95 12.5 19.95C12.472 19.95 12.45 19.972 12.45 20C12.45 20.028 12.472 20.05 12.5 20.05C12.528 20.05 12.55 20.028 12.55 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 8.05C12.528 8.05 12.55 8.028 12.55 8C12.55 7.972 12.528 7.95 12.5 7.95C12.472 7.95 12.45 7.972 12.45 8C12.45 8.028 12.472 8.05 12.5 8.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.55 20C16.55 19.972 16.528 19.95 16.5 19.95C16.472 19.95 16.45 19.972 16.45 20C16.45 20.028 16.472 20.05 16.5 20.05C16.528 20.05 16.55 20.028 16.55 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.55 20C8.55 19.972 8.528 19.95 8.5 19.95C8.472 19.95 8.45 19.972 8.45 20C8.45 20.028 8.472 20.05 8.5 20.05C8.528 20.05 8.55 20.028 8.55 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.55 12C20.55 11.972 20.528 11.95 20.5 11.95C20.472 11.95 20.45 11.972 20.45 12C20.45 12.028 20.472 12.05 20.5 12.05C20.528 12.05 20.55 12.028 20.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 16.05C20.528 16.05 20.55 16.028 20.55 16C20.55 15.972 20.528 15.95 20.5 15.95C20.472 15.95 20.45 15.972 20.45 16C20.45 16.028 20.472 16.05 20.5 16.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 8.05C20.528 8.05 20.55 8.028 20.55 8C20.55 7.972 20.528 7.95 20.5 7.95C20.472 7.95 20.45 7.972 20.45 8C20.45 8.028 20.472 8.05 20.5 8.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.55 20C20.55 19.972 20.528 19.95 20.5 19.95C20.472 19.95 20.45 19.972 20.45 20C20.45 20.028 20.472 20.05 20.5 20.05C20.528 20.05 20.55 20.028 20.55 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.55 12C4.55 11.972 4.528 11.95 4.5 11.95C4.472 11.95 4.45 11.972 4.45 12C4.45 12.028 4.472 12.05 4.5 12.05C4.528 12.05 4.55 12.028 4.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 16.05C4.528 16.05 4.55 16.028 4.55 16C4.55 15.972 4.528 15.95 4.5 15.95C4.472 15.95 4.45 15.972 4.45 16C4.45 16.028 4.472 16.05 4.5 16.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 8.05C4.528 8.05 4.55 8.028 4.55 8C4.55 7.972 4.528 7.95 4.5 7.95C4.472 7.95 4.45 7.972 4.45 8C4.45 8.028 4.472 8.05 4.5 8.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.55 20C4.55 19.972 4.528 19.95 4.5 19.95C4.472 19.95 4.45 19.972 4.45 20C4.45 20.028 4.472 20.05 4.5 20.05C4.528 20.05 4.55 20.028 4.55 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4.5 4H20.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BorderLeft({
  className,
  width = 25,
  height = 24,
  fill = 'none',

  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      fill={fill}
      {...props}
      className={className}
      viewBox="0 0 25 24"
    >
      <path
        d="M12.5 7.95C12.472 7.95 12.45 7.972 12.45 8C12.45 8.028 12.472 8.05 12.5 8.05C12.528 8.05 12.55 8.028 12.55 8C12.55 7.972 12.528 7.95 12.5 7.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 15.95C12.472 15.95 12.45 15.972 12.45 16C12.45 16.028 12.472 16.05 12.5 16.05C12.528 16.05 12.55 16.028 12.55 16C12.55 15.972 12.528 15.95 12.5 15.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 11.95C12.472 11.95 12.45 11.972 12.45 12C12.45 12.028 12.472 12.05 12.5 12.05C12.528 12.05 12.55 12.028 12.55 12C12.55 11.972 12.528 11.95 12.5 11.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.55 12C16.55 11.972 16.528 11.95 16.5 11.95C16.472 11.95 16.45 11.972 16.45 12C16.45 12.028 16.472 12.05 16.5 12.05C16.528 12.05 16.55 12.028 16.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 11.95C20.472 11.95 20.45 11.972 20.45 12C20.45 12.028 20.472 12.05 20.5 12.05C20.528 12.05 20.55 12.028 20.55 12C20.55 11.972 20.528 11.95 20.5 11.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.55 12C8.55 11.972 8.528 11.95 8.5 11.95C8.472 11.95 8.45 11.972 8.45 12C8.45 12.028 8.472 12.05 8.5 12.05C8.528 12.05 8.55 12.028 8.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 7.95C20.472 7.95 20.45 7.972 20.45 8C20.45 8.028 20.472 8.05 20.5 8.05C20.528 8.05 20.55 8.028 20.55 8C20.55 7.972 20.528 7.95 20.5 7.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 15.95C20.472 15.95 20.45 15.972 20.45 16C20.45 16.028 20.472 16.05 20.5 16.05C20.528 16.05 20.55 16.028 20.55 16C20.55 15.972 20.528 15.95 20.5 15.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 3.95C12.472 3.95 12.45 3.972 12.45 4C12.45 4.028 12.472 4.05 12.5 4.05C12.528 4.05 12.55 4.028 12.55 4C12.55 3.972 12.528 3.95 12.5 3.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.55 4C16.55 3.972 16.528 3.95 16.5 3.95C16.472 3.95 16.45 3.972 16.45 4C16.45 4.028 16.472 4.05 16.5 4.05C16.528 4.05 16.55 4.028 16.55 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.55 4C8.55 3.972 8.528 3.95 8.5 3.95C8.472 3.95 8.45 3.972 8.45 4C8.45 4.028 8.472 4.05 8.5 4.05C8.528 4.05 8.55 4.028 8.55 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 3.95C20.472 3.95 20.45 3.972 20.45 4C20.45 4.028 20.472 4.05 20.5 4.05C20.528 4.05 20.55 4.028 20.55 4C20.55 3.972 20.528 3.95 20.5 3.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 19.95C12.472 19.95 12.45 19.972 12.45 20C12.45 20.028 12.472 20.05 12.5 20.05C12.528 20.05 12.55 20.028 12.55 20C12.55 19.972 12.528 19.95 12.5 19.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.55 20C16.55 19.972 16.528 19.95 16.5 19.95C16.472 19.95 16.45 19.972 16.45 20C16.45 20.028 16.472 20.05 16.5 20.05C16.528 20.05 16.55 20.028 16.55 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.55 20C8.55 19.972 8.528 19.95 8.5 19.95C8.472 19.95 8.45 19.972 8.45 20C8.45 20.028 8.472 20.05 8.5 20.05C8.528 20.05 8.55 20.028 8.55 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 19.95C20.472 19.95 20.45 19.972 20.45 20C20.45 20.028 20.472 20.05 20.5 20.05C20.528 20.05 20.55 20.028 20.55 20C20.55 19.972 20.528 19.95 20.5 19.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4.5 20V4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BorderRight({
  className,
  width = 25,
  height = 24,
  fill = 'none',

  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      fill={fill}
      {...props}
      className={className}
      viewBox="0 0 25 24"
    >
      <path
        d="M12.5 16.05C12.528 16.05 12.55 16.028 12.55 16C12.55 15.972 12.528 15.95 12.5 15.95C12.472 15.95 12.45 15.972 12.45 16C12.45 16.028 12.472 16.05 12.5 16.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 8.05C12.528 8.05 12.55 8.028 12.55 8C12.55 7.972 12.528 7.95 12.5 7.95C12.472 7.95 12.45 7.972 12.45 8C12.45 8.028 12.472 8.05 12.5 8.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 12.05C12.528 12.05 12.55 12.028 12.55 12C12.55 11.972 12.528 11.95 12.5 11.95C12.472 11.95 12.45 11.972 12.45 12C12.45 12.028 12.472 12.05 12.5 12.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.45 12C8.45 12.028 8.472 12.05 8.5 12.05C8.528 12.05 8.55 12.028 8.55 12C8.55 11.972 8.528 11.95 8.5 11.95C8.472 11.95 8.45 11.972 8.45 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 12.05C4.528 12.05 4.55 12.028 4.55 12C4.55 11.972 4.528 11.95 4.5 11.95C4.472 11.95 4.45 11.972 4.45 12C4.45 12.028 4.472 12.05 4.5 12.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.45 12C16.45 12.028 16.472 12.05 16.5 12.05C16.528 12.05 16.55 12.028 16.55 12C16.55 11.972 16.528 11.95 16.5 11.95C16.472 11.95 16.45 11.972 16.45 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 16.05C4.528 16.05 4.55 16.028 4.55 16C4.55 15.972 4.528 15.95 4.5 15.95C4.472 15.95 4.45 15.972 4.45 16C4.45 16.028 4.472 16.05 4.5 16.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 8.05C4.528 8.05 4.55 8.028 4.55 8C4.55 7.972 4.528 7.95 4.5 7.95C4.472 7.95 4.45 7.972 4.45 8C4.45 8.028 4.472 8.05 4.5 8.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 20.05C12.528 20.05 12.55 20.028 12.55 20C12.55 19.972 12.528 19.95 12.5 19.95C12.472 19.95 12.45 19.972 12.45 20C12.45 20.028 12.472 20.05 12.5 20.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.45 20C8.45 20.028 8.472 20.05 8.5 20.05C8.528 20.05 8.55 20.028 8.55 20C8.55 19.972 8.528 19.95 8.5 19.95C8.472 19.95 8.45 19.972 8.45 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.45 20C16.45 20.028 16.472 20.05 16.5 20.05C16.528 20.05 16.55 20.028 16.55 20C16.55 19.972 16.528 19.95 16.5 19.95C16.472 19.95 16.45 19.972 16.45 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 20.05C4.528 20.05 4.55 20.028 4.55 20C4.55 19.972 4.528 19.95 4.5 19.95C4.472 19.95 4.45 19.972 4.45 20C4.45 20.028 4.472 20.05 4.5 20.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 4.05C12.528 4.05 12.55 4.028 12.55 4C12.55 3.972 12.528 3.95 12.5 3.95C12.472 3.95 12.45 3.972 12.45 4C12.45 4.028 12.472 4.05 12.5 4.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.45 4C8.45 4.028 8.472 4.05 8.5 4.05C8.528 4.05 8.55 4.028 8.55 4C8.55 3.972 8.528 3.95 8.5 3.95C8.472 3.95 8.45 3.972 8.45 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.45 4C16.45 4.028 16.472 4.05 16.5 4.05C16.528 4.05 16.55 4.028 16.55 4C16.55 3.972 16.528 3.95 16.5 3.95C16.472 3.95 16.45 3.972 16.45 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 4.05C4.528 4.05 4.55 4.028 4.55 4C4.55 3.972 4.528 3.95 4.5 3.95C4.472 3.95 4.45 3.972 4.45 4C4.45 4.028 4.472 4.05 4.5 4.05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20.5 4V20" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BorderBottom({
  className,
  width = 25,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      fill={fill}
      {...props}
      className={className}
      viewBox="0 0 25 24"
    >
      <path
        d="M8.45 12C8.45 12.028 8.472 12.05 8.5 12.05C8.528 12.05 8.55 12.028 8.55 12C8.55 11.972 8.528 11.95 8.5 11.95C8.472 11.95 8.45 11.972 8.45 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.45 12C16.45 12.028 16.472 12.05 16.5 12.05C16.528 12.05 16.55 12.028 16.55 12C16.55 11.972 16.528 11.95 16.5 11.95C16.472 11.95 16.45 11.972 16.45 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.45 12C12.45 12.028 12.472 12.05 12.5 12.05C12.528 12.05 12.55 12.028 12.55 12C12.55 11.972 12.528 11.95 12.5 11.95C12.472 11.95 12.45 11.972 12.45 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 7.95C12.472 7.95 12.45 7.972 12.45 8C12.45 8.028 12.472 8.05 12.5 8.05C12.528 8.05 12.55 8.028 12.55 8C12.55 7.972 12.528 7.95 12.5 7.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.45 4C12.45 4.028 12.472 4.05 12.5 4.05C12.528 4.05 12.55 4.028 12.55 4C12.55 3.972 12.528 3.95 12.5 3.95C12.472 3.95 12.45 3.972 12.45 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 15.95C12.472 15.95 12.45 15.972 12.45 16C12.45 16.028 12.472 16.05 12.5 16.05C12.528 16.05 12.55 16.028 12.55 16C12.55 15.972 12.528 15.95 12.5 15.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.45 4C8.45 4.028 8.472 4.05 8.5 4.05C8.528 4.05 8.55 4.028 8.55 4C8.55 3.972 8.528 3.95 8.5 3.95C8.472 3.95 8.45 3.972 8.45 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.45 4C16.45 4.028 16.472 4.05 16.5 4.05C16.528 4.05 16.55 4.028 16.55 4C16.55 3.972 16.528 3.95 16.5 3.95C16.472 3.95 16.45 3.972 16.45 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.45 12C4.45 12.028 4.472 12.05 4.5 12.05C4.528 12.05 4.55 12.028 4.55 12C4.55 11.972 4.528 11.95 4.5 11.95C4.472 11.95 4.45 11.972 4.45 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 7.95C4.472 7.95 4.45 7.972 4.45 8C4.45 8.028 4.472 8.05 4.5 8.05C4.528 8.05 4.55 8.028 4.55 8C4.55 7.972 4.528 7.95 4.5 7.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 15.95C4.472 15.95 4.45 15.972 4.45 16C4.45 16.028 4.472 16.05 4.5 16.05C4.528 16.05 4.55 16.028 4.55 16C4.55 15.972 4.528 15.95 4.5 15.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.45 4C4.45 4.028 4.472 4.05 4.5 4.05C4.528 4.05 4.55 4.028 4.55 4C4.55 3.972 4.528 3.95 4.5 3.95C4.472 3.95 4.45 3.972 4.45 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.45 12C20.45 12.028 20.472 12.05 20.5 12.05C20.528 12.05 20.55 12.028 20.55 12C20.55 11.972 20.528 11.95 20.5 11.95C20.472 11.95 20.45 11.972 20.45 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 7.95C20.472 7.95 20.45 7.972 20.45 8C20.45 8.028 20.472 8.05 20.5 8.05C20.528 8.05 20.55 8.028 20.55 8C20.55 7.972 20.528 7.95 20.5 7.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 15.95C20.472 15.95 20.45 15.972 20.45 16C20.45 16.028 20.472 16.05 20.5 16.05C20.528 16.05 20.55 16.028 20.55 16C20.55 15.972 20.528 15.95 20.5 15.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.45 4C20.45 4.028 20.472 4.05 20.5 4.05C20.528 4.05 20.55 4.028 20.55 4C20.55 3.972 20.528 3.95 20.5 3.95C20.472 3.95 20.45 3.972 20.45 4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20.5 20H4.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BorderAll({
  className,
  width = 25,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      fill={fill}
      {...props}
      className={className}
      viewBox="0 0 25 24"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.5 20H6.5C5.395 20 4.5 19.105 4.5 18V6C4.5 4.895 5.395 4 6.5 4H18.5C19.605 4 20.5 4.895 20.5 6V18C20.5 19.105 19.605 20 18.5 20Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 7.95C12.472 7.95 12.45 7.972 12.45 8C12.45 8.028 12.472 8.05 12.5 8.05C12.528 8.05 12.55 8.028 12.55 8C12.55 7.972 12.528 7.95 12.5 7.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 15.95C12.472 15.95 12.45 15.972 12.45 16C12.45 16.028 12.472 16.05 12.5 16.05C12.528 16.05 12.55 16.028 12.55 16C12.55 15.972 12.528 15.95 12.5 15.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 11.95C12.472 11.95 12.45 11.972 12.45 12C12.45 12.028 12.472 12.05 12.5 12.05C12.528 12.05 12.55 12.028 12.55 12C12.55 11.972 12.528 11.95 12.5 11.95"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.55 12C16.55 11.972 16.528 11.95 16.5 11.95C16.472 11.95 16.45 11.972 16.45 12C16.45 12.028 16.472 12.05 16.5 12.05C16.528 12.05 16.55 12.028 16.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.55 12C8.55 11.972 8.528 11.95 8.5 11.95C8.472 11.95 8.45 11.972 8.45 12C8.45 12.028 8.472 12.05 8.5 12.05C8.528 12.05 8.55 12.028 8.55 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ZoomIn({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.934 11.467V11.467C18.934 15.591 15.591 18.934 11.467 18.934V18.934C7.343 18.934 4 15.591 4 11.467V11.467C4 7.343 7.343 4 11.467 4V4C15.591 4 18.934 7.343 18.934 11.467Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20 20L16.75 16.75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11.4671 8.14671V14.7879"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.7877 11.4673H8.14657"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ZoomOut({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.934 11.467V11.467C18.934 15.591 15.591 18.934 11.467 18.934V18.934C7.343 18.934 4 15.591 4 11.467V11.467C4 7.343 7.343 4 11.467 4V4C15.591 4 18.934 7.343 18.934 11.467Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20 20L16.75 16.75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M14.7877 11.4673H8.14657"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CloudUpload({
  className,
  width = 46,
  height = 41,
  fill = 'none',
  stroke = '#D7DDE6',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      fill={fill}
      stroke={stroke}
      viewBox="0 0 46 41"
      {...props}
      className={className}
    >
      <path
        d="M28.6128 25.5L23 20.5"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.9956 20.5L17.3828 25.5"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M22.998 33.8333V20.5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M15.5165 32.1621H11.7747C7.64157 32.1621 4.29102 29.1773 4.29102 25.4954C4.29102 21.8135 7.64157 18.8288 11.7747 18.8288L11.756 18.7115C11.2903 15.8078 12.2621 12.8669 14.4195 10.651C16.5769 8.43502 19.7075 7.16213 23.0002 7.16211C26.2929 7.16213 29.4236 8.43502 31.581 10.651C33.7383 12.8669 34.7101 15.8078 34.2445 18.7115L34.2257 18.8288C38.3589 18.8288 41.7094 21.8135 41.7094 25.4954C41.7094 29.1773 38.3589 32.1621 34.2257 32.1621H30.4839"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FolderOpen({ width = 20, height = 20, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M16.6667 9.39404V7.45065C16.6667 6.53018 15.9205 5.78398 15 5.78398H10.441C10.1651 5.78399 9.90714 5.64749 9.75197 5.41943L8.58113 3.69854C8.42596 3.47047 8.16797 3.33397 7.89212 3.33398H4.16667C3.24619 3.33398 2.5 4.08018 2.5 5.00065V15.2801C2.5 15.648 2.64615 16.0009 2.90631 16.261C3.16646 16.5212 3.5193 16.6673 3.88722 16.6673V16.6673C4.53739 16.6673 5.10034 16.2157 5.24138 15.581L6.37667 10.4724C6.54612 9.70988 7.22246 9.16733 8.00362 9.16732H15.8327C16.3382 9.16732 16.8164 9.39677 17.1327 9.79111C17.4491 10.1854 17.5693 10.702 17.4596 11.1955L16.5337 15.3622C16.3643 16.1248 15.6879 16.6673 14.9067 16.6673H3.88722"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FolderBlank({ width = 20, height = 20, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15.8333 5.78398H10.4408C10.165 5.78398 9.90667 5.64732 9.75167 5.41898L8.58083 3.69815C8.42583 3.47065 8.16833 3.33398 7.8925 3.33398H4.16667C3.24583 3.33398 2.5 4.07982 2.5 5.00065V15.0007C2.5 15.9215 3.24583 16.6673 4.16667 16.6673H15.8333C16.7542 16.6673 17.5 15.9215 17.5 15.0007V7.45065C17.5 6.53065 16.7542 5.78398 15.8333 5.78398Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ForwardArrows({ width = 32, height = 32, ...props }: IconProps) {
  return (
    <svg width={height} height={height} viewBox="0 0 32 32" fill="none" {...props}>
      <path
        d="M17.7781 12.4375L21.3356 15.995L17.7781 19.5525"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.0003 3.99229V3.99229C19.1883 3.9792 22.2495 5.23978 24.5037 7.49402C26.7579 9.74826 28.0185 12.8094 28.0054 15.9974V15.9974C28.0185 19.1853 26.7579 22.2465 24.5037 24.5008C22.2495 26.755 19.1883 28.0156 16.0003 28.0025V28.0025C12.8124 28.0156 9.75119 26.755 7.49695 24.5008C5.24271 22.2465 3.98213 19.1853 3.99522 15.9974V15.9974C3.98213 12.8094 5.24271 9.74826 7.49695 7.49402C9.75119 5.23978 12.8124 3.9792 16.0003 3.99229Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.8503 12.4375L15.4078 15.995L11.8503 19.5525"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Spinner({ height = 16, width = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <path d="M7.99984 11.7461V13.9994" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.34643 10.6543L3.75977 12.241" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.25333 7.99935H2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M3.75977 3.75977L5.34643 5.34643"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7.99984 4V2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11.1802 4.81977L12.2402 3.75977"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 7.99935H13" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M12.24 12.2405L11.8866 11.8871"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Loader({ height = 16, width = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <path
        d="M14.7527 8C15.4416 8 16.0099 7.43826 15.903 6.75777C15.805 6.1347 15.6335 5.52394 15.391 4.93853C14.989 3.96793 14.3997 3.08601 13.6569 2.34315C12.914 1.60028 12.0321 1.011 11.0615 0.608964C10.4761 0.36648 9.8653 0.194973 9.24223 0.0970342C8.56174 -0.00992957 8 0.558421 8 1.24727V1.24727C8 1.93611 8.56539 2.48049 9.23663 2.63522C9.53322 2.70358 9.82433 2.79659 10.1068 2.91361C10.7748 3.19029 11.3817 3.59582 11.893 4.10705C12.4042 4.61828 12.8097 5.2252 13.0864 5.89315C13.2034 6.17567 13.2964 6.46678 13.3648 6.76337C13.5195 7.43461 14.0639 8 14.7527 8V8Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function DeleteCircle({ width = 16, height = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={width} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 21V21C7.029 21 3 16.971 3 12V12C3 7.029 7.029 3 12 3V3C16.971 3 21 7.029 21 12V12C21 16.971 16.971 21 12 21Z"
        fill="#FF4842"
      />

      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.63959 8.63959C8.93248 8.3467 9.40736 8.3467 9.70025 8.63959L11.9999 10.9393L14.2996 8.63959C14.5925 8.3467 15.0674 8.3467 15.3603 8.63959C15.6531 8.93248 15.6531 9.40736 15.3603 9.70025L13.0606 11.9999L15.3603 14.2996C15.6531 14.5925 15.6531 15.0674 15.3603 15.3603C15.0674 15.6531 14.5925 15.6531 14.2996 15.3603L11.9999 13.0606L9.70025 15.3603C9.40736 15.6531 8.93248 15.6531 8.63959 15.3603C8.3467 15.0674 8.3467 14.5925 8.63959 14.2996L10.9393 11.9999L8.63959 9.70025C8.3467 9.40736 8.3467 8.93248 8.63959 8.63959Z"
        fill="white"
      />
    </svg>
  )
}

export function Checkmark({ width = 16, height = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <circle cx="8.00006" cy="7.99859" r="6.0025" />
      <path
        d="M5.62842 8.22515L7.07369 9.67042L7.06435 9.66108L10.325 6.40039"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Info({ width = 16, height = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 15C5.686 15 3 12.314 3 9C3 5.686 5.686 3 9 3C12.314 3 15 5.686 15 9C15 12.314 12.314 15 9 15ZM8.997 5.73047C8.52781 5.73047 8.14701 6.11127 8.15041 6.58047C8.15041 7.04967 8.53121 7.43047 9.0004 7.43047C9.4696 7.43047 9.85039 7.04967 9.85039 6.58047C9.85039 6.11127 9.4696 5.73047 8.997 5.73047ZM9.75 9C9.75 8.58579 9.41421 8.25 9 8.25C8.58579 8.25 8.25 8.58579 8.25 9V12.3334C8.25 12.7476 8.58579 13.0834 9 13.0834C9.41421 13.0834 9.75 12.7476 9.75 12.3334V9Z"
      />
    </svg>
  )
}

export function MoreOptions({ width = 16, height = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <path
        d="M7.99848 11.668C7.81507 11.668 7.66501 11.818 7.66701 12.0014C7.66701 12.1849 7.81707 12.3349 8.00048 12.3349C8.18389 12.3349 8.33396 12.1849 8.33396 12.0014C8.33396 11.818 8.18389 11.668 7.99848 11.668"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.99848 7.66406C7.81507 7.66406 7.66501 7.81412 7.66701 7.99753C7.66701 8.18094 7.81707 8.33101 8.00048 8.33101C8.18389 8.33101 8.33396 8.18094 8.33396 7.99753C8.33396 7.81412 8.18389 7.66406 7.99848 7.66406"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.99848 3.66406C7.81507 3.66406 7.66501 3.81412 7.66701 3.99753C7.66701 4.18094 7.81707 4.33101 8.00048 4.33101C8.18389 4.33101 8.33396 4.18094 8.33396 3.99753C8.33396 3.81412 8.18389 3.66406 7.99848 3.66406"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Copy({ width = 16, height = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <rect
        x="4.66602"
        y="4.66406"
        width="9.33722"
        height="9.33722"
        rx="2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66582 11.3333H3.33194C2.59525 11.3333 1.99805 10.7361 1.99805 9.99943V3.32998C1.99805 2.5933 2.59525 1.99609 3.33194 1.99609H10.0014C10.7381 1.99609 11.3353 2.5933 11.3353 3.32998V4.66387"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Warning({ width = 16, height = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 17" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.35316 3.45737L14.4592 12.3934C15.0525 13.432 14.3025 14.7247 13.1065 14.7247H2.89449C1.69783 14.7247 0.947826 13.432 1.54183 12.3934L6.64783 3.45737C7.24583 2.41004 8.75516 2.41004 9.35316 3.45737Z"
      />
      <path
        d="M8.0013 9.44646V6.95312"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00064 11.4479C7.90864 11.4479 7.83397 11.5226 7.83464 11.6146C7.83464 11.7066 7.9093 11.7813 8.0013 11.7813C8.0933 11.7813 8.16797 11.7066 8.16797 11.6146C8.16797 11.5226 8.0933 11.4479 8.00064 11.4479"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ErrorIcon({ width = 16, height = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1 0.699219H17V16.6992H1V0.699219Z"
        stroke="white"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 2.69922C12.314 2.69922 15 5.38522 15 8.69922C15 12.0132 12.314 14.6992 9 14.6992C5.686 14.6992 3 12.0132 3 8.69922C3 5.38522 5.686 2.69922 9 2.69922Z"
        fill="#E4403B"
      />
      <path
        d="M8.99935 9.03255V5.69922"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.99868 11.3659C8.90668 11.3659 8.83202 11.4406 8.83268 11.5326C8.83268 11.6246 8.90735 11.6992 8.99935 11.6992C9.09135 11.6992 9.16602 11.6246 9.16602 11.5326C9.16602 11.4406 9.09135 11.3659 8.99868 11.3659"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Share({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M8.55286 10.1132C9.59439 11.1547 9.59439 12.8434 8.55286 13.8849C7.51133 14.9264 5.82268 14.9264 4.78115 13.8849C3.73962 12.8434 3.73962 11.1547 4.78115 10.1132C5.82268 9.07165 7.51133 9.07165 8.55286 10.1132"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.2189 4.78115C20.2604 5.82268 20.2604 7.51133 19.2189 8.55286C18.1773 9.59439 16.4887 9.59439 15.4472 8.55286C14.4056 7.51133 14.4056 5.82268 15.4472 4.78115C16.4887 3.73962 18.1773 3.73962 19.2189 4.78115"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.2189 15.4472C20.2604 16.4887 20.2604 18.1773 19.2189 19.2189C18.1773 20.2604 16.4887 20.2604 15.4472 19.2189C14.4056 18.1773 14.4056 16.4887 15.4472 15.4472C16.4887 14.4056 18.1773 14.4056 19.2189 15.4472"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.04004 10.8096L14.96 7.84961"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.04004 13.1895L14.96 16.1495"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Puzzle({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M21.0036 15.6641V18.8854"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.003 7.27378V10.4951H21.004C20.5373 10.4009 20.0539 10.4323 19.6034 10.5862C18.766 10.8724 18.1307 11.5635 17.9157 12.4219C17.7135 13.213 17.8879 14.0532 18.3884 14.6983C18.8888 15.3435 19.6592 15.7214 20.4757 15.7223C20.6531 15.722 20.8301 15.7042 21.004 15.6693V18.8906C21.004 19.4507 20.7815 19.9879 20.3855 20.384C19.9894 20.7801 19.4522 21.0025 18.8921 21.0025H15.6707V21.0035C15.7649 20.5368 15.7335 20.0535 15.5797 19.6029C15.2934 18.7655 14.6024 18.1302 13.7439 17.9152C12.9528 17.713 12.1127 17.8875 11.4675 18.3879C10.8223 18.8884 10.4444 19.6587 10.4436 20.4753C10.4439 20.6527 10.4616 20.8296 10.4966 21.0035L7.27624 21.0025C6.11019 21.0027 5.16471 20.0577 5.16436 18.8916V15.6703C4.99046 15.7052 4.81353 15.723 4.63614 15.7233C3.81961 15.7224 3.04924 15.3445 2.54878 14.6993C2.04832 14.0542 1.87386 13.214 2.07608 12.4229C2.29111 11.5645 2.92641 10.8734 3.76378 10.5872C4.21435 10.4333 4.69768 10.4019 5.16436 10.4961H5.16336V7.27478C5.16332 6.71466 5.38581 6.17747 5.78187 5.78141C6.17794 5.38534 6.71513 5.16286 7.27524 5.1629H10.4966C10.4616 4.98899 10.4439 4.81207 10.4436 4.63468C10.4444 3.81815 10.8223 3.04778 11.4675 2.54732C12.1127 2.04686 12.9528 1.8724 13.7439 2.07461C14.602 2.29025 15.2928 2.92533 15.5797 3.76232C15.7335 4.21288 15.7649 4.69621 15.6707 5.1629H18.8921C19.4522 5.16286 19.9894 5.38534 20.3855 5.78141C20.7815 6.17747 21.004 6.71466 21.004 7.27478"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Padlock({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17 21H7C5.895 21 5 20.105 5 19V11C5 9.895 5.895 9 7 9H17C18.105 9 19 9.895 19 11V19C19 20.105 18.105 21 17 21Z"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 17.09V14.5"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5303 13.2197C12.8232 13.5126 12.8232 13.9874 12.5303 14.2803C12.2374 14.5732 11.7626 14.5732 11.4697 14.2803C11.1768 13.9874 11.1768 13.5126 11.4697 13.2197C11.7626 12.9268 12.2374 12.9268 12.5303 13.2197"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 9V7V7C8 4.791 9.791 3 12 3V3C14.209 3 16 4.791 16 7V7V9"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Speedometer({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M18.3639 5.63604C21.8787 9.15076 21.8787 14.8492 18.3639 18.3639C14.8492 21.8787 9.15074 21.8787 5.63604 18.3639C2.12132 14.8492 2.12132 9.15074 5.63604 5.63604C9.15076 2.12132 14.8492 2.12132 18.3639 5.63604"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.4129 19.031C17.2359 18.585 16.9609 18.185 16.6089 17.859C16.0139 17.307 15.2359 17 14.4239 17C13.0699 17 10.9299 17 9.57594 17C8.76394 17 7.98594 17.307 7.38994 17.859C7.03794 18.185 6.76394 18.585 6.58594 19.031"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.4142 10.5858C14.1953 11.3668 14.1953 12.6332 13.4142 13.4142C12.6332 14.1953 11.3668 14.1953 10.5858 13.4142C9.80474 12.6332 9.80474 11.3668 10.5858 10.5858C11.3668 9.80474 12.6332 9.80474 13.4142 10.5858"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 3V5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M16.5004 4.20996L15.6304 5.70996"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.49957 4.20996L8.36957 5.70996"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.20996 7.49957L5.70996 8.36957"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M21 12H19.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.5 12H3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M13.79 11.13L19.79 7.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Meta({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.0522 8.06536C11.8089 8.18532 10.6725 8.51193 9.56927 9.06633C5.17922 11.2724 1.66451 16.9488 0.446681 23.7997C0.225767 25.0424 0.102969 26.1068 0.0270589 27.4365C-0.0259275 28.3649 0.00259253 30.2276 0.0805116 30.9248C0.404206 33.8215 1.31082 36.0244 2.82529 37.5938C3.70791 38.5085 4.69133 39.1307 5.87332 39.5223C6.79392 39.8273 7.62452 39.9534 8.71144 39.9533C10.796 39.9531 12.3218 39.423 13.9354 38.1384C14.689 37.5385 15.8402 36.308 16.6878 35.1963C18.1909 33.2252 19.1649 31.6479 22.2879 26.1273L24.0069 23.0888L24.3805 23.7044C24.8651 24.5033 26.5933 27.3884 27.6412 29.148C30.2605 33.5461 31.7808 35.6918 33.4165 37.299C35.0443 38.8984 36.558 39.6647 38.5537 39.8997C39.0878 39.9626 40.187 39.9708 40.6942 39.9156C42.0748 39.7655 43.3113 39.2936 44.3316 38.5274C44.6758 38.269 45.3168 37.647 45.6005 37.2962C46.7651 35.8563 47.5484 33.7915 47.8472 31.3735C48.0739 29.5404 48.0474 27.2317 47.7743 25.0201C46.9845 18.6238 44.1933 13.0437 40.3298 10.1375C38.012 8.39398 35.3674 7.70662 32.8962 8.20542C30.3014 8.72916 27.779 10.6657 25.0909 14.1977C24.8956 14.4544 24.7161 14.6861 24.6921 14.7125C24.6567 14.7516 24.5736 14.668 24.2502 14.2679C20.7302 9.9128 17.5552 8.01536 13.8417 8.04748C13.4766 8.05064 13.1213 8.05868 13.0522 8.06536ZM35.2226 12.2584C36.4774 12.5382 37.6172 13.2253 38.7238 14.3691C39.4722 15.1427 40.0663 15.9567 40.6422 16.9975C42.1696 19.7581 43.057 23.0196 43.3722 27.0302C43.4421 27.9192 43.4315 30.1404 43.3548 30.7095C43.0418 33.0294 42.1795 34.3121 40.683 34.6837C40.2595 34.7888 39.4627 34.796 39.0432 34.6985C37.9316 34.44 37.1492 33.7851 35.8216 32.0017C34.8577 30.7068 32.8005 27.4677 30.4869 23.6022C28.7283 20.664 28.1363 19.7099 27.25 18.3856L27.0019 18.0148L27.4128 17.3985C29.5062 14.2585 31.3081 12.6481 33.1805 12.2438C33.4732 12.1805 33.6147 12.1726 34.236 12.1846C34.7295 12.1941 35.0375 12.2172 35.2226 12.2584ZM14.5231 13.3223C15.9291 13.5176 17.1271 14.2008 18.5428 15.6148C19.3813 16.4522 20.1861 17.4245 21.1459 18.7597L21.5505 19.3224L21.4323 19.506C21.3674 19.607 20.9056 20.3196 20.4062 21.0896C19.1875 22.9686 18.1076 24.6504 16.9261 26.5097C15.6531 28.513 15.3198 29.0226 14.6015 30.0633C12.5516 33.0337 11.337 34.2435 10.0273 34.62C9.03008 34.9066 8.00432 34.8009 7.19902 34.3287C6.90001 34.1533 6.40849 33.6715 6.18352 33.3332C5.6886 32.589 5.36699 31.5802 5.22683 30.3326C5.16875 29.8156 5.169 28.1033 5.22729 27.3712C5.62905 22.3239 7.36913 17.728 9.8393 15.1899C10.9859 14.0118 12.0494 13.4283 13.3392 13.2695C13.5177 13.2475 14.2053 13.2782 14.5231 13.3223Z"
        fill="url(#paint0_linear_2971_8293)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.0522 8.06536C11.8089 8.18532 10.6725 8.51193 9.56927 9.06633C5.17922 11.2724 1.66451 16.9488 0.446681 23.7997C0.225767 25.0424 0.102969 26.1068 0.0270589 27.4365C-0.0259275 28.3649 0.00259253 30.2276 0.0805116 30.9248C0.404206 33.8215 1.31082 36.0244 2.82529 37.5938C3.70791 38.5085 4.69133 39.1307 5.87332 39.5223C6.79392 39.8273 7.62452 39.9534 8.71144 39.9533C10.796 39.9531 12.3218 39.423 13.9354 38.1384C14.689 37.5385 15.8402 36.308 16.6878 35.1963C18.1909 33.2252 19.1649 31.6479 22.2879 26.1273L24.0069 23.0888L24.3805 23.7044C24.8651 24.5033 26.5933 27.3884 27.6412 29.148C30.2605 33.5461 31.7808 35.6918 33.4165 37.299C35.0443 38.8984 36.558 39.6647 38.5537 39.8997C39.0878 39.9626 40.187 39.9708 40.6942 39.9156C42.0748 39.7655 43.3113 39.2936 44.3316 38.5274C44.6758 38.269 45.3168 37.647 45.6005 37.2962C46.7651 35.8563 47.5484 33.7915 47.8472 31.3735C48.0739 29.5404 48.0474 27.2317 47.7743 25.0201C46.9845 18.6238 44.1933 13.0437 40.3298 10.1375C38.012 8.39398 35.3674 7.70662 32.8962 8.20542C30.3014 8.72916 27.779 10.6657 25.0909 14.1977C24.8956 14.4544 24.7161 14.6861 24.6921 14.7125C24.6567 14.7516 24.5736 14.668 24.2502 14.2679C20.7302 9.9128 17.5552 8.01536 13.8417 8.04748C13.4766 8.05064 13.1213 8.05868 13.0522 8.06536ZM35.2226 12.2584C36.4774 12.5382 37.6172 13.2253 38.7238 14.3691C39.4722 15.1427 40.0663 15.9567 40.6422 16.9975C42.1696 19.7581 43.057 23.0196 43.3722 27.0302C43.4421 27.9192 43.4315 30.1404 43.3548 30.7095C43.0418 33.0294 42.1795 34.3121 40.683 34.6837C40.2595 34.7888 39.4627 34.796 39.0432 34.6985C37.9316 34.44 37.1492 33.7851 35.8216 32.0017C34.8577 30.7068 32.8005 27.4677 30.4869 23.6022C28.7283 20.664 28.1363 19.7099 27.25 18.3856L27.0019 18.0148L27.4128 17.3985C29.5062 14.2585 31.3081 12.6481 33.1805 12.2438C33.4732 12.1805 33.6147 12.1726 34.236 12.1846C34.7295 12.1941 35.0375 12.2172 35.2226 12.2584ZM14.5231 13.3223C15.9291 13.5176 17.1271 14.2008 18.5428 15.6148C19.3813 16.4522 20.1861 17.4245 21.1459 18.7597L21.5505 19.3224L21.4323 19.506C21.3674 19.607 20.9056 20.3196 20.4062 21.0896C19.1875 22.9686 18.1076 24.6504 16.9261 26.5097C15.6531 28.513 15.3198 29.0226 14.6015 30.0633C12.5516 33.0337 11.337 34.2435 10.0273 34.62C9.03008 34.9066 8.00432 34.8009 7.19902 34.3287C6.90001 34.1533 6.40849 33.6715 6.18352 33.3332C5.6886 32.589 5.36699 31.5802 5.22683 30.3326C5.16875 29.8156 5.169 28.1033 5.22729 27.3712C5.62905 22.3239 7.36913 17.728 9.8393 15.1899C10.9859 14.0118 12.0494 13.4283 13.3392 13.2695C13.5177 13.2475 14.2053 13.2782 14.5231 13.3223Z"
        fill="url(#paint1_radial_2971_8293)"
      />
      <path
        d="M29.1463 21.399C23.0667 11.5113 19.0187 8.04688 13.7963 8.04688L13.7305 13.242C17.1498 13.242 19.8012 15.9382 25.5671 25.6485L25.9187 26.2397L29.1463 21.399Z"
        fill="url(#paint2_linear_2971_8293)"
      />
      <defs>
        <linearGradient
          id="paint0_linear_2971_8293"
          x1="5.49863"
          y1="11.3365"
          x2="47.9938"
          y2="38.194"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3182F3" />
          <stop offset="0.13599" stopColor="#0164E0" />
          <stop offset="0.559391" stopColor="#0869E1" />
          <stop offset="0.96875" stopColor="#307FEF" />
        </linearGradient>
        <radialGradient
          id="paint1_radial_2971_8293"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(23.9969 19.8069) rotate(90) scale(17.1633 25.8205)"
        >
          <stop stopColor="#3183F3" />
          <stop offset="1" stopColor="#3183F3" />
        </radialGradient>
        <linearGradient
          id="paint2_linear_2971_8293"
          x1="14.7634"
          y1="10.2718"
          x2="27.6677"
          y2="23.6051"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3183F3" />
          <stop offset="0.660785" stopColor="#2669D9" />
          <stop offset="1" stopColor="#3183F3" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function GoogleAnalytics({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M32.5439 7.16131V40.3409C32.5439 44.0536 35.1083 46.1222 37.8234 46.1222C40.3374 46.1222 43.1029 44.3627 43.1029 40.3409V7.41269C43.1029 4.00931 40.5889 1.88281 37.8234 1.88281C35.0579 1.88281 32.5439 4.22794 32.5439 7.16131Z"
        fill="#F9AB00"
      />
      <path
        d="M18.7168 24.0032V40.3416C18.7168 44.0542 21.281 46.1229 23.9963 46.1229C26.5103 46.1229 29.2758 44.3634 29.2758 40.3416V24.2545C29.2758 20.8511 26.7617 18.7246 23.9963 18.7246C21.2308 18.7246 18.7168 21.0699 18.7168 24.0032Z"
        fill="#E37400"
      />
      <mask id="mask0_2971_8281" maskUnits="userSpaceOnUse" x="4" y="35" width="12" height="12">
        <path d="M4.88965 35.5527H15.456V46.1447H4.88965V35.5527Z" fill="white" />
      </mask>
      <g mask="url(#mask0_2971_8281)">
        <path
          d="M15.4486 40.8441C15.4486 40.9304 15.4465 41.0168 15.4423 41.1031C15.438 41.1893 15.4316 41.2754 15.4231 41.3614C15.4148 41.4474 15.4041 41.5331 15.3915 41.6186C15.3788 41.7041 15.364 41.7891 15.3471 41.8738C15.3303 41.9586 15.3114 42.0428 15.2904 42.1266C15.2694 42.2104 15.2464 42.2937 15.2213 42.3763C15.1961 42.4589 15.1691 42.5409 15.14 42.6223C15.1109 42.7037 15.0798 42.7842 15.0468 42.8641C15.0136 42.9438 14.9786 43.0228 14.9418 43.1009C14.9048 43.1791 14.8659 43.2562 14.8253 43.3323C14.7845 43.4086 14.7419 43.4837 14.6975 43.5578C14.653 43.6318 14.6069 43.7048 14.5589 43.7767C14.5109 43.8484 14.4611 43.9191 14.4096 43.9884C14.3581 44.0578 14.305 44.1259 14.2503 44.1927C14.1954 44.2596 14.139 44.3249 14.081 44.3889C14.0229 44.4529 13.9634 44.5154 13.9023 44.5766C13.8411 44.6377 13.7786 44.6972 13.7146 44.7552C13.6506 44.8132 13.5851 44.8696 13.5184 44.9244C13.4516 44.9792 13.3835 45.0323 13.3141 45.0838C13.2446 45.1353 13.174 45.1851 13.1023 45.2331C13.0304 45.2809 12.9574 45.3272 12.8833 45.3716C12.8091 45.4161 12.734 45.4586 12.6579 45.4993C12.5816 45.5401 12.5045 45.5788 12.4264 45.6158C12.3483 45.6527 12.2693 45.6877 12.1895 45.7208C12.1096 45.7538 12.029 45.7849 11.9478 45.8141C11.8664 45.8432 11.7844 45.8702 11.7016 45.8953C11.619 45.9204 11.5358 45.9434 11.4519 45.9644C11.3681 45.9854 11.2838 46.0043 11.1991 46.0212C11.1144 46.0381 11.0293 46.0528 10.9438 46.0654C10.8583 46.0782 10.7725 46.0887 10.6866 46.0972C10.6006 46.1057 10.5145 46.1121 10.4281 46.1162C10.3419 46.1204 10.2555 46.1226 10.1691 46.1226C10.0826 46.1226 9.9964 46.1204 9.91002 46.1162C9.82377 46.1121 9.73765 46.1057 9.65165 46.0972C9.56565 46.0887 9.4799 46.0782 9.3944 46.0654C9.30902 46.0528 9.2239 46.0381 9.13915 46.0212C9.0544 46.0043 8.97015 45.9854 8.88627 45.9644C8.80252 45.9434 8.71927 45.9204 8.63652 45.8953C8.5539 45.8702 8.4719 45.8432 8.39052 45.8141C8.30915 45.7849 8.22852 45.7538 8.14877 45.7208C8.0689 45.6877 7.9899 45.6527 7.91177 45.6158C7.83377 45.5788 7.75652 45.5401 7.6804 45.4993C7.60415 45.4586 7.52902 45.4161 7.4549 45.3716C7.38077 45.3272 7.30777 45.2809 7.23602 45.2331C7.16415 45.1851 7.09352 45.1353 7.02415 45.0838C6.95477 45.0323 6.88665 44.9792 6.81977 44.9244C6.75302 44.8696 6.68765 44.8132 6.62365 44.7552C6.55965 44.6972 6.49702 44.6377 6.4359 44.5766C6.3749 44.5154 6.31527 44.4529 6.25727 44.3889C6.19927 44.3249 6.14277 44.2596 6.08802 44.1927C6.03315 44.1259 5.98002 44.0578 5.92852 43.9884C5.87715 43.9191 5.8274 43.8484 5.7794 43.7767C5.7314 43.7048 5.68515 43.6318 5.64077 43.5578C5.59627 43.4837 5.55377 43.4086 5.51302 43.3323C5.47227 43.2562 5.4334 43.1791 5.39652 43.1009C5.35952 43.0228 5.32452 42.9438 5.29152 42.8641C5.2584 42.7842 5.2274 42.7037 5.19827 42.6223C5.16915 42.5409 5.14202 42.4589 5.1169 42.3763C5.0919 42.2937 5.06877 42.2104 5.04777 42.1267C5.0269 42.0428 5.0079 41.9586 4.99102 41.8738C4.97415 41.7891 4.9594 41.7041 4.94677 41.6186C4.93402 41.5331 4.92352 41.4474 4.91502 41.3614C4.90652 41.2754 4.90027 41.1893 4.89602 41.1031C4.89177 41.0168 4.88965 40.9304 4.88965 40.8441C4.88965 40.7577 4.89177 40.6713 4.89602 40.5851C4.90027 40.4987 4.90652 40.4126 4.91502 40.3267C4.92352 40.2407 4.93402 40.1549 4.94677 40.0696C4.9594 39.9841 4.97415 39.8989 4.99102 39.8142C5.0079 39.7296 5.0269 39.6452 5.04777 39.5614C5.06877 39.4777 5.0919 39.3944 5.1169 39.3117C5.14202 39.2291 5.16915 39.1471 5.19827 39.0657C5.2274 38.9844 5.2584 38.9038 5.29152 38.8241C5.32452 38.7442 5.35952 38.6652 5.39652 38.5872C5.4334 38.5091 5.47227 38.4319 5.51302 38.3557C5.55377 38.2796 5.59627 38.2044 5.64077 38.1303C5.68515 38.0562 5.7314 37.9832 5.7794 37.9114C5.8274 37.8396 5.87715 37.7689 5.92852 37.6996C5.98002 37.6302 6.03315 37.5622 6.08802 37.4953C6.14277 37.4286 6.19927 37.3632 6.25727 37.2992C6.31527 37.2352 6.3749 37.1726 6.4359 37.1116C6.49702 37.0504 6.55965 36.9909 6.62365 36.9328C6.68765 36.8748 6.75302 36.8184 6.81977 36.7637C6.88665 36.7088 6.95477 36.6557 7.02415 36.6042C7.09352 36.5528 7.16415 36.5031 7.23602 36.4551C7.30777 36.4071 7.38077 36.3608 7.4549 36.3164C7.52902 36.2721 7.60415 36.2294 7.6804 36.1888C7.75652 36.1481 7.83377 36.1092 7.91177 36.0723C7.9899 36.0353 8.0689 36.0003 8.14877 35.9673C8.22852 35.9342 8.30915 35.9032 8.39052 35.8741C8.4719 35.8449 8.5539 35.8178 8.63652 35.7928C8.71927 35.7677 8.80252 35.7447 8.88627 35.7237C8.97015 35.7027 9.0544 35.6837 9.13915 35.6669C9.2239 35.6501 9.30902 35.6353 9.3944 35.6226C9.4799 35.6099 9.56565 35.5993 9.65165 35.5909C9.73765 35.5824 9.82377 35.5761 9.91002 35.5718C9.9964 35.5676 10.0826 35.5654 10.1691 35.5654C10.2555 35.5654 10.3419 35.5676 10.4281 35.5718C10.5145 35.5761 10.6006 35.5824 10.6866 35.5909C10.7725 35.5993 10.8583 35.6099 10.9438 35.6226C11.0293 35.6353 11.1144 35.6501 11.1991 35.6669C11.2838 35.6837 11.3681 35.7027 11.4519 35.7237C11.5358 35.7447 11.619 35.7677 11.7016 35.7928C11.7844 35.8178 11.8664 35.8449 11.9478 35.8741C12.029 35.9032 12.1096 35.9342 12.1895 35.9673C12.2693 36.0003 12.3483 36.0353 12.4264 36.0723C12.5045 36.1092 12.5816 36.1481 12.6579 36.1888C12.734 36.2294 12.8091 36.2721 12.8833 36.3164C12.9574 36.3608 13.0304 36.4071 13.1023 36.4551C13.1741 36.5031 13.2446 36.5528 13.3141 36.6042C13.3835 36.6557 13.4516 36.7088 13.5184 36.7637C13.5851 36.8184 13.6506 36.8748 13.7146 36.9328C13.7786 36.9909 13.8411 37.0504 13.9023 37.1116C13.9634 37.1726 14.0229 37.2352 14.081 37.2992C14.139 37.3632 14.1954 37.4286 14.2503 37.4953C14.305 37.5622 14.3581 37.6302 14.4096 37.6996C14.4611 37.7689 14.5109 37.8396 14.5589 37.9114C14.6069 37.9832 14.653 38.0562 14.6975 38.1303C14.7419 38.2044 14.7845 38.2796 14.8253 38.3557C14.8659 38.4319 14.9048 38.5091 14.9418 38.5872C14.9786 38.6652 15.0136 38.7442 15.0468 38.8241C15.0798 38.9038 15.1109 38.9844 15.14 39.0657C15.1691 39.1471 15.1961 39.2291 15.2213 39.3117C15.2464 39.3944 15.2694 39.4777 15.2904 39.5614C15.3114 39.6452 15.3303 39.7296 15.3471 39.8142C15.364 39.8989 15.3788 39.9841 15.3915 40.0696C15.4041 40.1549 15.4148 40.2407 15.4231 40.3267C15.4316 40.4126 15.438 40.4987 15.4423 40.5851C15.4465 40.6713 15.4486 40.7577 15.4486 40.8441Z"
          fill="#E37400"
        />
      </g>
    </svg>
  )
}

export function GoogleTagManager({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M28.1736 46.034L19.8418 37.9094L37.7354 19.6367L46.3618 28.0913L28.1736 46.034Z"
        fill="#8AB4F8"
      />
      <path
        d="M28.2095 10.1131L19.9077 1.63672L1.755 19.6176C-0.585 21.9576 -0.585 25.7513 1.755 28.094L19.635 46.0913L28.0895 38.1822L14.4668 23.8558L28.2095 10.1131Z"
        fill="#4285F4"
      />
      <path
        d="M46.2426 19.757L28.2426 1.75705C25.8998 -0.585682 22.1007 -0.585682 19.758 1.75705C17.4153 4.09977 17.4153 7.89886 19.758 10.2416L37.758 28.2416C40.1007 30.5843 43.8998 30.5843 46.2426 28.2416C48.5853 25.8989 48.5853 22.0998 46.2426 19.757Z"
        fill="#8AB4F8"
      />
      <path
        d="M23.8627 48.0007C27.1011 48.0007 29.7263 45.3755 29.7263 42.1371C29.7263 38.8987 27.1011 36.2734 23.8627 36.2734C20.6243 36.2734 17.999 38.8987 17.999 42.1371C17.999 45.3755 20.6243 48.0007 23.8627 48.0007Z"
        fill="#246FDB"
      />
    </svg>
  )
}

export function GoogleAds({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M2.89204 32.9276L17.5793 7.79102C19.4457 8.88902 28.8534 14.0936 30.3723 15.0834L15.6847 40.2218C14.0784 42.3431 0.857039 36.1466 2.89204 32.9266V32.9284V32.9276Z"
        fill="#FBBC04"
      />
      <path
        d="M45.0899 32.9259L30.4029 7.79282C28.3501 4.37619 23.9278 3.13482 20.2954 5.15232C16.6633 7.16994 15.5573 11.5159 17.6107 15.0843L32.2987 40.2209C34.3517 43.6362 38.7738 44.8766 42.4063 42.8588C45.8797 40.8428 47.1447 36.3428 45.0899 32.9293V32.9258V32.9259Z"
        fill="#4285F4"
      />
      <path
        d="M16.6194 36.6432C16.6194 36.7608 16.6164 36.8783 16.6105 36.9958C16.6046 37.1133 16.5958 37.2306 16.5839 37.3476C16.572 37.4647 16.5573 37.5813 16.5396 37.6977C16.5219 37.8141 16.5013 37.9299 16.4778 38.0453C16.4541 38.1606 16.4278 38.2753 16.3984 38.3894C16.3691 38.5036 16.3369 38.6168 16.3019 38.7294C16.2669 38.8419 16.229 38.9536 16.1884 39.0643C16.1478 39.1751 16.1044 39.2848 16.0581 39.3934C16.012 39.5022 15.9631 39.6097 15.9115 39.7159C15.8599 39.8223 15.8056 39.9273 15.7488 40.0311C15.6919 40.1348 15.6325 40.2371 15.5705 40.3381C15.5084 40.4389 15.4439 40.5382 15.3769 40.6361C15.3098 40.7338 15.2404 40.8299 15.1685 40.9244C15.0966 41.0189 15.0224 41.1116 14.9459 41.2026C14.8693 41.2934 14.7905 41.3824 14.7095 41.4697C14.6285 41.5568 14.5453 41.6419 14.46 41.7251C14.3746 41.8083 14.2873 41.8893 14.1979 41.9683C14.1085 42.0473 14.0171 42.1242 13.9239 42.1988C13.8306 42.2734 13.7355 42.3457 13.6386 42.4158C13.5416 42.4858 13.443 42.5536 13.3428 42.6189C13.2424 42.6843 13.1405 42.7472 13.037 42.8077C12.9335 42.8681 12.8285 42.9261 12.7221 42.9816C12.6158 43.0369 12.508 43.0898 12.3989 43.1401C12.2899 43.1904 12.1795 43.2381 12.0681 43.2831C11.9566 43.3281 11.844 43.3704 11.7305 43.4101C11.6169 43.4497 11.5024 43.4866 11.3869 43.5207C11.2714 43.5548 11.1551 43.5862 11.0381 43.6148C10.921 43.6433 10.8034 43.6691 10.685 43.6921C10.5666 43.7151 10.4479 43.7351 10.3285 43.7523C10.2091 43.7697 10.0894 43.7841 9.9694 43.7956C9.84927 43.8071 9.72902 43.8157 9.6084 43.8216C9.4879 43.8273 9.3674 43.8302 9.24665 43.8302C9.12602 43.8302 9.0054 43.8273 8.8849 43.8216C8.7644 43.8157 8.64415 43.8071 8.52402 43.7956C8.40402 43.7841 8.28427 43.7697 8.1649 43.7523C8.04552 43.7351 7.92665 43.7151 7.8084 43.6921C7.69002 43.6691 7.57227 43.6433 7.45527 43.6148C7.33827 43.5862 7.22202 43.5548 7.10652 43.5207C6.99102 43.4866 6.87652 43.4497 6.7629 43.4101C6.64927 43.3704 6.53677 43.3281 6.42527 43.2831C6.31377 43.2381 6.20352 43.1904 6.0944 43.1401C5.9854 43.0898 5.87765 43.0369 5.77127 42.9816C5.66477 42.9261 5.5599 42.8681 5.4564 42.8077C5.3529 42.7472 5.25102 42.6843 5.15065 42.6189C5.05027 42.5536 4.95165 42.4858 4.85477 42.4158C4.7579 42.3457 4.66277 42.2734 4.56952 42.1988C4.47627 42.1242 4.3849 42.0473 4.29552 41.9683C4.20602 41.8893 4.11877 41.8083 4.0334 41.7251C3.94802 41.6419 3.8649 41.5568 3.7839 41.4697C3.7029 41.3824 3.62402 41.2934 3.54752 41.2026C3.47102 41.1116 3.39677 41.0189 3.3249 40.9244C3.25302 40.8299 3.18352 40.7338 3.11652 40.6361C3.04952 40.5382 2.9849 40.4389 2.9229 40.3381C2.8609 40.2371 2.8014 40.1348 2.74452 40.0311C2.68765 39.9273 2.6334 39.8223 2.5819 39.7159C2.53027 39.6097 2.4814 39.5022 2.43515 39.3934C2.38902 39.2848 2.34565 39.1751 2.30502 39.0643C2.26427 38.9536 2.22652 38.8419 2.1914 38.7294C2.1564 38.6168 2.12427 38.5036 2.0949 38.3894C2.06565 38.2753 2.03915 38.1606 2.01565 38.0453C1.99215 37.9299 1.97152 37.8141 1.95377 37.6977C1.93602 37.5813 1.92127 37.4647 1.90952 37.3476C1.89765 37.2306 1.88877 37.1133 1.8829 36.9958C1.8769 36.8783 1.87402 36.7608 1.87402 36.6432C1.87402 36.5256 1.8769 36.4079 1.8829 36.2904C1.88877 36.1731 1.89765 36.0557 1.90952 35.9387C1.92127 35.8217 1.93602 35.7049 1.95377 35.5886C1.97152 35.4722 1.99215 35.3564 2.01565 35.2411C2.03915 35.1257 2.06565 35.0109 2.0949 34.8968C2.12427 34.7827 2.1564 34.6694 2.1914 34.5568C2.22652 34.4443 2.26427 34.3327 2.30502 34.2219C2.34565 34.1112 2.38902 34.0014 2.43515 33.8928C2.4814 33.7841 2.53027 33.6766 2.5819 33.5703C2.6334 33.4639 2.68765 33.3589 2.74452 33.2552C2.8014 33.1514 2.8609 33.0492 2.9229 32.9483C2.9849 32.8474 3.04952 32.7481 3.11652 32.6502C3.18352 32.5524 3.25302 32.4563 3.3249 32.3618C3.39677 32.2673 3.47102 32.1747 3.54752 32.0837C3.62402 31.9928 3.7029 31.9038 3.7839 31.8167C3.8649 31.7294 3.94802 31.6443 4.0334 31.5612C4.11877 31.4779 4.20602 31.3969 4.29552 31.3179C4.3849 31.2389 4.47627 31.1621 4.56952 31.0874C4.66277 31.0129 4.7579 30.9406 4.85477 30.8704C4.95165 30.8004 5.05027 30.7327 5.15065 30.6673C5.25102 30.6021 5.3529 30.5391 5.4564 30.4787C5.5599 30.4182 5.66477 30.3602 5.77127 30.3048C5.87765 30.2493 5.9854 30.1964 6.0944 30.1462C6.20352 30.0958 6.31377 30.0482 6.42527 30.0032C6.53677 29.9582 6.64927 29.9158 6.7629 29.8762C6.87652 29.8366 6.99102 29.7997 7.10652 29.7656C7.22202 29.7314 7.33827 29.7001 7.45527 29.6716C7.57227 29.6429 7.69002 29.6172 7.8084 29.5942C7.92665 29.5713 8.04552 29.5512 8.1649 29.5339C8.28427 29.5167 8.40402 29.5023 8.52402 29.4907C8.64415 29.4792 8.7644 29.4706 8.8849 29.4648C9.0054 29.4591 9.12602 29.4561 9.24665 29.4561C9.3674 29.4561 9.4879 29.4591 9.6084 29.4648C9.72902 29.4706 9.84927 29.4792 9.9694 29.4907C10.0894 29.5023 10.2091 29.5167 10.3285 29.5339C10.4479 29.5512 10.5666 29.5713 10.685 29.5942C10.8034 29.6172 10.921 29.6429 11.0381 29.6716C11.1551 29.7001 11.2714 29.7314 11.3869 29.7656C11.5024 29.7997 11.6169 29.8366 11.7305 29.8762C11.844 29.9158 11.9566 29.9582 12.0681 30.0032C12.1795 30.0482 12.2899 30.0958 12.3989 30.1462C12.508 30.1964 12.6158 30.2493 12.7221 30.3048C12.8285 30.3602 12.9335 30.4182 13.037 30.4787C13.1405 30.5391 13.2424 30.6021 13.3428 30.6673C13.443 30.7327 13.5416 30.8004 13.6386 30.8704C13.7355 30.9406 13.8306 31.0129 13.9239 31.0874C14.0171 31.1621 14.1085 31.2389 14.1979 31.3179C14.2873 31.3969 14.3746 31.4779 14.46 31.5612C14.5453 31.6443 14.6285 31.7294 14.7095 31.8167C14.7905 31.9038 14.8693 31.9928 14.9459 32.0837C15.0224 32.1747 15.0966 32.2673 15.1685 32.3618C15.2404 32.4563 15.3098 32.5524 15.3769 32.6502C15.4439 32.7481 15.5084 32.8474 15.5705 32.9483C15.6325 33.0492 15.6919 33.1514 15.7488 33.2552C15.8056 33.3589 15.8599 33.4639 15.9115 33.5703C15.9631 33.6766 16.012 33.7841 16.0581 33.8928C16.1044 34.0014 16.1478 34.1112 16.1884 34.2219C16.229 34.3327 16.2669 34.4443 16.3019 34.5568C16.3369 34.6694 16.3691 34.7827 16.3984 34.8968C16.4278 35.0109 16.4541 35.1257 16.4778 35.2411C16.5013 35.3564 16.5219 35.4722 16.5396 35.5886C16.5573 35.7049 16.572 35.8217 16.5839 35.9387C16.5958 36.0557 16.6046 36.1731 16.6105 36.2904C16.6164 36.4079 16.6194 36.5256 16.6194 36.6432Z"
        fill="#34A853"
      />
    </svg>
  )
}

export function Tiktok({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M19.6578 18.9052V17.0365C19.0655 16.9509 18.4633 16.8975 17.8414 16.8975C10.428 16.8869 4.39648 23.4118 4.39648 31.4426C4.39648 36.3656 6.66693 40.7228 10.1417 43.3606C7.90086 40.7656 6.52872 37.2734 6.52872 33.4503C6.52872 25.5369 12.3924 19.0867 19.6578 18.9052Z"
        fill="#FF165D"
      />
      <path
        d="M19.982 40.0896C23.289 40.0896 25.9938 37.2383 26.1123 33.6929L26.1222 2.00769H31.4725C31.3638 1.35625 31.3047 0.683473 31.3047 0H23.9997L23.9899 31.6852C23.8715 35.2306 21.1666 38.0819 17.8597 38.0819C16.8331 38.0819 15.8657 37.8043 15.0068 37.313C16.1124 38.9896 17.9288 40.0896 19.982 40.0896Z"
        fill="#FF165D"
      />
      <path
        d="M41.4735 12.7642V11.0023C39.4301 11.0023 37.5347 10.3508 35.9355 9.21875C37.357 10.9809 39.2819 12.2624 41.4735 12.7642Z"
        fill="#FF165D"
      />
      <path
        d="M35.9383 9.21424C34.3785 7.28137 33.4408 4.76108 33.4408 2.00586H31.4863C31.9897 5.01739 33.6482 7.60178 35.9383 9.21424Z"
        fill="#3EC1D3"
      />
      <path
        d="M17.849 24.7875C14.4631 24.7875 11.709 27.7671 11.709 31.43C11.709 33.9824 13.0515 36.2036 15.006 37.3142C14.2756 36.2249 13.8412 34.8901 13.8412 33.4377C13.8412 29.7748 16.5954 26.7952 19.9813 26.7952C20.6131 26.7952 21.2251 26.9126 21.7976 27.1049V19.0316C21.2053 18.946 20.6032 18.8926 19.9813 18.8926C19.8727 18.8926 19.774 18.9033 19.6654 18.9033V25.0972C19.083 24.905 18.4808 24.7875 17.849 24.7875Z"
        fill="#3EC1D3"
      />
      <path
        d="M41.4708 12.7588V18.8993C37.6801 18.8993 34.1659 17.5858 31.303 15.3645V31.4367C31.303 39.4568 25.2717 45.9925 17.8483 45.9925C14.9856 45.9925 12.3203 45.0099 10.1387 43.3547C12.5967 46.206 16.101 48.0002 19.9806 48.0002C27.394 48.0002 33.4354 41.4751 33.4354 33.4444V17.3722C36.2981 19.5935 39.8123 20.907 43.603 20.907V13.0045C42.8626 13.0045 42.1518 12.919 41.4708 12.7588Z"
        fill="#3EC1D3"
      />
      <path
        d="M31.3066 31.4376V15.3654C34.1695 17.5868 37.6837 18.9002 41.4744 18.9002V12.7597C39.2828 12.2579 37.3579 10.9764 35.9365 9.21424C33.6462 7.60178 31.9977 5.01739 31.4745 2.00586H26.1242L26.1143 33.6909C25.9959 37.2364 23.291 40.0878 19.9842 40.0878C17.9308 40.0878 16.1244 38.9878 14.999 37.3219C13.0445 36.2005 11.7019 33.99 11.7019 31.4376C11.7019 27.7747 14.4561 24.7952 17.842 24.7952C18.4738 24.7952 19.0858 24.9126 19.6584 25.1049V18.9109C12.393 19.0818 6.5293 25.532 6.5293 33.4453C6.5293 37.2684 7.90143 40.7499 10.1422 43.3556C12.3238 45.0109 14.9891 45.9934 17.8519 45.9934C25.2654 45.9934 31.3066 39.4577 31.3066 31.4376Z"
        fill="black"
      />
    </svg>
  )
}

export function WhatsApp({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect width="48" height="48" rx="24" fill="#0DBF43" />
      <path
        d="M20.4245 16.6025C20.671 16.6124 20.9441 16.6241 21.2037 17.1995C21.3804 17.5921 21.6776 18.3231 21.915 18.907C22.0909 19.3396 22.2339 19.6915 22.2708 19.765C22.3574 19.9378 22.4149 20.14 22.2996 20.3703C22.2819 20.4057 22.2655 20.4391 22.2499 20.4709C22.164 20.6463 22.1006 20.7758 21.9538 20.9465C21.8952 21.0147 21.8345 21.0882 21.774 21.1617C21.6554 21.3056 21.537 21.4492 21.4342 21.5517C21.2605 21.7239 21.0797 21.9112 21.282 22.2569C21.4843 22.6025 22.1791 23.7338 23.2083 24.6498C24.3162 25.6357 25.2782 26.052 25.7652 26.2628C25.8598 26.3037 25.9364 26.3369 25.9927 26.3649C26.3393 26.5377 26.541 26.5087 26.7431 26.2781C26.9452 26.0474 27.6079 25.2694 27.839 24.9235C28.0701 24.5776 28.3008 24.635 28.6182 24.7504C28.9355 24.8658 30.6376 25.7017 30.9841 25.8747C31.0523 25.9087 31.116 25.9394 31.1749 25.9677C31.4159 26.0837 31.5786 26.162 31.648 26.2781C31.7344 26.4226 31.7343 27.114 31.4459 27.921C31.1576 28.728 29.7441 29.5064 29.109 29.564C29.0479 29.5695 28.9871 29.5766 28.9246 29.5839C28.3377 29.6528 27.5972 29.7396 24.9541 28.6993C21.6985 27.4179 19.5527 24.2411 19.1124 23.5893C19.0767 23.5364 19.0522 23.5002 19.0393 23.4829L19.0352 23.4774C18.8477 23.2272 17.6256 21.5962 17.6256 19.9088C17.6256 18.3181 18.4088 17.4839 18.7694 17.0998C18.7943 17.0733 18.8171 17.049 18.8376 17.0267C19.1547 16.6808 19.5299 16.5944 19.7608 16.5944L20.4245 16.6025Z"
        fill="white"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.6934 37.059L12.6594 29.8944C11.4448 27.7926 10.8068 25.4084 10.8098 22.9821C10.813 15.3584 17.0289 9.15625 24.6674 9.15625C28.3741 9.15813 31.8532 10.5979 34.4698 13.2113C37.0864 15.8248 38.5261 19.2986 38.5248 22.9932C38.5214 30.6162 32.3045 36.8195 24.6672 36.8195H24.6611C22.3421 36.8186 20.0634 36.2379 18.0393 35.1364L10.6934 37.059ZM24.6713 11.4882C18.3181 11.4882 13.1514 16.6432 13.1491 22.9794C13.146 25.143 13.7565 27.2633 14.9099 29.0952L15.1839 29.53L14.0202 33.7705L18.3795 32.6296L18.8004 32.8785C20.5684 33.9257 22.5955 34.4795 24.6627 34.4806H24.667C31.0153 34.4806 36.182 29.3251 36.1845 22.9886C36.1893 21.4783 35.8939 19.982 35.3154 18.5865C34.7368 17.1909 33.8867 15.9237 32.8142 14.8583C31.7476 13.7871 30.4787 12.9376 29.081 12.3592C27.6833 11.7807 26.1845 11.4847 24.6713 11.4882Z"
        fill="white"
      />
    </svg>
  )
}

export function BackgroundPuzzle({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect width="48" height="48" rx="8" fill="#F0F2F8" />
      <path
        d="M33.0041 27.6709V30.8922"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M33.0025 19.2748V22.4961H33.0035C32.5368 22.4019 32.0535 22.4333 31.6029 22.5871C30.7655 22.8734 30.1302 23.5645 29.9152 24.4229C29.713 25.214 29.8874 26.0541 30.3879 26.6993C30.8884 27.3445 31.6587 27.7224 32.4753 27.7233C32.6526 27.723 32.8296 27.7052 33.0035 27.6703V30.8916C33.0035 31.4517 32.781 31.9889 32.385 32.385C31.9889 32.781 31.4517 33.0035 30.8916 33.0035H27.6703V33.0045C27.7644 32.5378 27.733 32.0545 27.5792 31.6039C27.2929 30.7665 26.6019 30.1312 25.7434 29.9162C24.9524 29.714 24.1122 29.8884 23.467 30.3889C22.8218 30.8894 22.4439 31.6597 22.4431 32.4763C22.4434 32.6536 22.4611 32.8306 22.4961 33.0045L19.2758 33.0035C18.1097 33.0037 17.1642 32.0586 17.1639 30.8926V27.6713C16.99 27.7062 16.813 27.724 16.6357 27.7243C15.8191 27.7234 15.0488 27.3455 14.5483 26.7003C14.0478 26.0551 13.8734 25.215 14.0756 24.4239C14.2906 23.5655 14.9259 22.8744 15.7633 22.5881C16.2139 22.4343 16.6972 22.4029 17.1639 22.4971H17.1629V19.2758C17.1628 18.7156 17.3853 18.1784 17.7814 17.7824C18.1774 17.3863 18.7146 17.1638 19.2748 17.1639H22.4961C22.4611 16.99 22.4434 16.813 22.4431 16.6357C22.4439 15.8191 22.8218 15.0488 23.467 14.5483C24.1122 14.0478 24.9524 13.8734 25.7434 14.0756C26.6016 14.2912 27.2923 14.9263 27.5792 15.7633C27.733 16.2139 27.7644 16.6972 27.6703 17.1639H30.8916C31.4517 17.1638 31.9889 17.3863 32.385 17.7824C32.781 18.1784 33.0035 18.7156 33.0035 19.2758"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LeftCornerPosition({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M18 20H6C4.895 20 4 19.105 4 18L4 6"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.95 12C7.95 12.028 7.972 12.05 8 12.05C8.028 12.05 8.05 12.028 8.05 12C8.05 11.972 8.028 11.95 8 11.95C7.972 11.95 7.95 11.972 7.95 12"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.95 12C15.95 12.028 15.972 12.05 16 12.05C16.028 12.05 16.05 12.028 16.05 12C16.05 11.972 16.028 11.95 16 11.95C15.972 11.95 15.95 11.972 15.95 12"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.95 12C11.95 12.028 11.972 12.05 12 12.05C12.028 12.05 12.05 12.028 12.05 12C12.05 11.972 12.028 11.95 12 11.95C11.972 11.95 11.95 11.972 11.95 12"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.95C11.972 7.95 11.95 7.972 11.95 8C11.95 8.028 11.972 8.05 12 8.05C12.028 8.05 12.05 8.028 12.05 8C12.05 7.972 12.028 7.95 12 7.95"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.95C11.972 15.95 11.95 15.972 11.95 16C11.95 16.028 11.972 16.05 12 16.05C12.028 16.05 12.05 16.028 12.05 16C12.05 15.972 12.028 15.95 12 15.95"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function RightCornerPosition({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M19 5.875V17.875C19 18.98 18.105 19.875 17 19.875H5"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 15.925C11.028 15.925 11.05 15.903 11.05 15.875C11.05 15.847 11.028 15.825 11 15.825C10.972 15.825 10.95 15.847 10.95 15.875C10.95 15.903 10.972 15.925 11 15.925"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 7.925C11.028 7.925 11.05 7.903 11.05 7.875C11.05 7.847 11.028 7.825 11 7.825C10.972 7.825 10.95 7.847 10.95 7.875C10.95 7.903 10.972 7.925 11 7.925"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 11.925C11.028 11.925 11.05 11.903 11.05 11.875C11.05 11.847 11.028 11.825 11 11.825C10.972 11.825 10.95 11.847 10.95 11.875C10.95 11.903 10.972 11.925 11 11.925"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.95 11.875C6.95 11.903 6.972 11.925 7 11.925C7.028 11.925 7.05 11.903 7.05 11.875C7.05 11.847 7.028 11.825 7 11.825C6.972 11.825 6.95 11.847 6.95 11.875"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.95 11.875C14.95 11.903 14.972 11.925 15 11.925C15.028 11.925 15.05 11.903 15.05 11.875C15.05 11.847 15.028 11.825 15 11.825C14.972 11.825 14.95 11.847 14.95 11.875"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Outline({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M7.588 3H5C3.895 3 3 3.895 3 5V7.588"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.4102 20.9982H18.9982C20.1032 20.9982 20.9982 20.1032 20.9982 18.9982V16.4102"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 16.4102V18.9982C3 20.1032 3.895 20.9982 5 20.9982H7.588"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.9982 7.588V5C20.9982 3.895 20.1032 3 18.9982 3H16.4102"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function StartsLight({ className, width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      {...props}
      className={className}
    >
      <g id="Group">
        <path
          id="Path"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M2.99609 16.7941C5.20615 16.7941 6.99776 18.5858 6.99776 20.7958C6.99776 18.5858 8.78937 16.7941 10.9994 16.7941C8.78937 16.7941 6.99776 15.0025 6.99776 12.7925C6.99776 15.0025 5.20615 16.7941 2.99609 16.7941Z"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          id="Path_2"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M13.001 13.7927C15.211 13.7927 17.0026 15.5843 17.0026 17.7943C17.0026 15.5843 18.7943 13.7927 21.0043 13.7927C18.7943 13.7927 17.0026 12.0011 17.0026 9.79102C17.0026 12.0011 15.211 13.7927 13.001 13.7927V13.7927Z"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          id="Path_3"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M6.99805 6.78975C9.20811 6.78975 10.9997 8.58136 10.9997 10.7914C10.9997 8.58136 12.7913 6.78975 15.0014 6.78975C12.7913 6.78975 10.9997 4.99815 10.9997 2.78809C10.9997 4.99815 9.20811 6.78975 6.99805 6.78975Z"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

export function CheckMarkCircle({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <circle
        cx="12.0003"
        cy="12.0003"
        r="9.00375"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.44287 12.3392L10.6108 14.5071L10.5968 14.4931L15.4878 9.60205"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MagicWand({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12.0002 18.0024V21.0037"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.0002 2.99658V5.99783"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.7555 16.2446L5.6333 18.3668"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.3668 5.6333L16.2446 7.7555"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.99783 12.0002H2.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.0037 12.0002H18.0024"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.7555 7.7555L5.6333 5.6333"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.0002 18.0024V21.0037"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.0002 2.99658V5.99783"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.7555 16.2446L5.6333 18.3668"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.3668 5.6333L16.2446 7.7555"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.99783 12.0002H2.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.0037 12.0002H18.0024"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.7555 7.7555L5.6333 5.6333"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.0035 20.0035L11.8735 11.8735"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Microphone({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.051 13.101L10.102 9.05C10.101 6.814 8.288 5 6.051 5C3.814 5 2 6.814 2 9.051C2 11.288 3.814 13.101 6.051 13.101Z"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.86513 9.28711L14.9261 15.9811C15.2041 16.3491 15.1681 16.8651 14.8421 17.1911L14.1901 17.8431C13.8641 18.1691 13.3481 18.2041 12.9801 17.9271L6.28613 12.8661"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.0001 10.9998L20.2541 9.25378C19.3031 8.30278 17.7621 8.30278 16.8111 9.25378V9.25378C15.8601 10.2048 15.8601 11.7458 16.8111 12.6968L18.0731 13.9588L19.2781 15.1638C20.2601 16.1458 20.2601 17.7388 19.2781 18.7208V18.7208C18.2961 19.7028 16.7031 19.7028 15.7211 18.7208L14.5161 17.5158"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function JustifyLeft1({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M17.002 7.99826H3.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.002 12.0002H3.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.0032 16.0017H3.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function JustifyLeft2({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M20.0032 3.99679H3.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.002 7.99826H3.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.002 12.0002H3.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.0032 16.0017H3.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.9999 20.0036H3.99658"
        stroke="#61666D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function UnsplashIcon({ width = 32, height = 32, fill, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 32 32"
      {...props}
    >
      <g clipPath="url(#clip0_344_6434)">
        <path d="M10 9V0H22V9H10ZM22 14H32V32H0V14H10V23H22V14Z" fill={fill} />
      </g>
      <defs>
        <clipPath id="clip0_344_6434">
          <rect width="32" height="32" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function ArrowRight({ width = 6, height = 10, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      fill="none"
      viewBox="0 0 6 10"
      {...props}
    >
      <path
        d="M1 9L5 5L1 1"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Cart({ width = 18, height = 19, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 18 19"
      fill={fill}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.87667 11.6601L3.35449 4.47461H15.875C16.5206 4.47461 16.9936 5.08051 16.8369 5.70723L15.5002 11.0542C15.2969 11.8664 14.6067 12.4633 13.7737 12.5466L7.01466 13.2229C6.00715 13.3231 5.08591 12.6498 4.87667 11.6601Z"
        fill="#B7C2D2"
        stroke="#B7C2D2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.35417 4.47494L2.7096 1.5H1"
        stroke="#B7C2D2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4948 16.6387C14.2945 16.6387 14.1319 16.8014 14.1339 17.0017C14.1339 17.202 14.2965 17.3646 14.4968 17.3646C14.6971 17.3646 14.8598 17.202 14.8598 17.0017C14.8588 16.8014 14.6961 16.6387 14.4948 16.6387"
        stroke="#B7C2D2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.15353 16.6382C5.95321 16.6382 5.79058 16.8009 5.79257 17.0012C5.79058 17.2025 5.9542 17.3651 6.15452 17.3651C6.35483 17.3651 6.51746 17.2025 6.51746 17.0022C6.51746 16.8009 6.35483 16.6382 6.15353 16.6382"
        stroke="#B7C2D2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function EditPencil({
  width = 24,
  height = 24,
  fill = 'none',
  stroke = '#717984',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.293 15.6185L15.619 5.2925C16.009 4.9025 16.642 4.9025 17.032 5.2925L18.708 6.9685C19.098 7.3585 19.098 7.9915 18.708 8.3815L8.381 18.7065C8.194 18.8945 7.94 18.9995 7.675 18.9995H5V16.3245C5 16.0595 5.105 15.8055 5.293 15.6185Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.75 7.16016L16.84 10.2502"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function StepList({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
    >
      <path
        d="M11 4H20"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.1499 9H19.9999"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 9H4H5.25V4L4 5.25"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 15H20"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.1499 20H19.9999"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 15H6.5V17L4 18.5V20H6.75"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CartOutlined({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.40902 14.246L5.87402 7H18.5C19.151 7 19.628 7.611 19.47 8.243L18.122 13.635C17.917 14.454 17.221 15.056 16.381 15.14L9.56502 15.822C8.54902 15.923 7.62002 15.244 7.40902 14.246Z"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.874 7L5.224 4H3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.1088 19.2668C16.9068 19.2668 16.7428 19.4308 16.7448 19.6328C16.7448 19.8348 16.9088 19.9988 17.1108 19.9988C17.3128 19.9988 17.4768 19.8348 17.4768 19.6328C17.4758 19.4308 17.3118 19.2668 17.1088 19.2668"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.69724 19.2663C8.49524 19.2663 8.33124 19.4303 8.33324 19.6323C8.33124 19.8353 8.49624 19.9993 8.69824 19.9993C8.90024 19.9993 9.06424 19.8353 9.06424 19.6333C9.06424 19.4303 8.90024 19.2663 8.69724 19.2663"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Pin({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 13V13C10.343 13 9 11.657 9 10V10C9 8.343 10.343 7 12 7V7C13.657 7 15 8.343 15 10V10C15 11.657 13.657 13 12 13Z"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 21C12 21 5 15.25 5 10C5 6.134 8.134 3 12 3C15.866 3 19 6.134 19 10C19 15.25 12 21 12 21Z"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Money({ width = 13, height = 20, fill = 'none', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 13 20" fill={fill} {...props}>
      <path
        d="M1 13.6008C1 15.589 2.61177 17.2008 4.6 17.2008H8.2C10.1882 17.2008 11.8 15.589 11.8 13.6008C11.8 11.6126 10.1882 10.0008 8.2 10.0008H4.6C2.61178 10.0008 1 8.38901 1 6.40078C1 4.41256 2.61177 2.80078 4.6 2.80078H8.2C10.1882 2.80078 11.8 4.41256 11.8 6.40078"
        stroke="#707984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.3999 1V19"
        stroke="#707984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Finance({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.5 21H6.5C5.395 21 4.5 20.105 4.5 19V5C4.5 3.895 5.395 3 6.5 3H17.5C18.605 3 19.5 3.895 19.5 5V19C19.5 20.105 18.605 21 17.5 21Z"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 7.5H16"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 10.5H16"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 15H16"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 18H16"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 6.75V6"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 11.25V12"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.198 10.714C8.392 11.032 8.724 11.252 9.125 11.252H9.5H9.947C10.529 11.252 11 10.78 11 10.199C11 9.716 10.671 9.295 10.203 9.177L8.797 8.825C8.329 8.707 8 8.286 8 7.803C8 7.222 8.472 6.75 9.053 6.75H9.5H9.875C10.275 6.75 10.606 6.969 10.8 7.286"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FinanceHand({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
    >
      <path
        d="M7 7H17"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 11H7"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 17H6C4.34315 17 3 15.6569 3 14V6C3 4.34315 4.34315 3 6 3H18C19.6569 3 21 4.34315 21 6V12"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14 16.9998V12.5C14 11.6716 14.6715 11 15.5 11V11C16.3284 11 17 11.6716 17 12.5V14.7507L19.3217 15.1293C20.3832 15.3024 21.1177 16.2839 20.9844 17.3511L20.6224 20.248C20.4973 21.2489 19.6465 22 18.6379 22H14.8418C14.173 22 13.5485 21.6657 13.1776 21.1093L11.2376 18.1988C10.8636 17.6379 10.9376 16.891 11.4143 16.4142H11.4143C11.6795 16.149 12.0393 16 12.4144 16C12.7895 16 13.1493 16.149 13.4145 16.4142L14 16.9998Z"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MapArrow({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.8452 18.3127L17.9072 7.35371C18.2052 6.54971 17.4222 5.76671 16.6182 6.06471L5.65419 10.1297C4.73019 10.4727 4.80319 11.8027 5.75819 12.0427L10.6982 13.2837L11.9312 18.2077C12.1712 19.1637 13.5022 19.2367 13.8452 18.3127V18.3127Z"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Hourglass({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
    >
      <path
        d="M10 18H14"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.979 3H7.021C6.469 3 6.021 3.448 6.021 4V6.378C6.021 6.799 6.154 7.21 6.401 7.551L9.621 12L6.401 16.449C6.154 16.79 6.021 17.201 6.021 17.622V20C6.021 20.552 6.469 21 7.021 21H16.978C17.53 21 17.978 20.552 17.978 20V17.658C17.978 17.214 17.83 16.783 17.558 16.432L14.121 12L17.559 7.567C17.831 7.216 17.979 6.785 17.979 6.341V4C17.979 3.448 17.531 3 16.979 3Z"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Square({
  width = 56,
  height = 56,
  fill = 'none',
  stroke = '#363940',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 56 56"
      fill={fill}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M42.973 47.75H13.027C10.6633 47.75 8.75 45.8343 8.75 43.473V13.527C8.75 11.1633 10.6657 9.25 13.027 9.25H42.9707C45.3343 9.25 47.2477 11.1657 47.2477 13.527V43.4707C47.25 45.8343 45.3343 47.75 42.973 47.75Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MenuList({
  width = 44,
  height = 45,
  fill = 'none',
  stroke = '#363940',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 44 45"
      fill={fill}
      {...props}
    >
      <path
        d="M19.957 22.5116H29.7051"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.957 31.8255L33.9629 31.8372"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="0.991211"
        y="1.49121"
        width="42.0175"
        height="42.0175"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.957 13.151H33.9629"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6179 12.5792C10.2959 12.5805 10.0358 12.8423 10.0367 13.1643C10.0376 13.4863 10.2991 13.7468 10.6211 13.7463C10.943 13.7459 11.2038 13.4848 11.2039 13.1628C11.2045 13.0074 11.1429 12.8582 11.0328 12.7486C10.9227 12.639 10.7733 12.5779 10.6179 12.5792"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6179 21.9164C10.2959 21.9176 10.0358 22.1795 10.0367 22.5015C10.0376 22.8235 10.2991 23.0839 10.6211 23.0835C10.943 23.0831 11.2038 22.8219 11.2039 22.4999C11.2045 22.3446 11.1429 22.1954 11.0328 22.0858C10.9227 21.9761 10.7733 21.9151 10.6179 21.9164"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6179 31.2536C10.2959 31.2549 10.0358 31.5168 10.0367 31.8388C10.0376 32.1608 10.2991 32.4212 10.6211 32.4208C10.943 32.4204 11.2038 32.1592 11.2039 31.8372C11.2045 31.6818 11.1429 31.5327 11.0328 31.423C10.9227 31.3134 10.7733 31.2524 10.6179 31.2536"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MenuListDrop({
  width = 44,
  height = 45,
  fill = 'none',
  stroke = '#363940',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 44 45"
      fill={fill}
      {...props}
    >
      <path
        d="M36 10.8333V6.16667C36 3.58833 33.9117 1.5 31.3333 1.5H5.66667C3.08833 1.5 1 3.58833 1 6.16667V17.8333C1 20.4117 3.08833 22.5 5.66667 22.5H10.3333"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M39.369 43.5H13.9637C11.957 43.5 10.333 41.876 10.333 39.8694V14.464C10.333 12.4574 11.957 10.8334 13.9637 10.8334H39.3713C41.3757 10.8334 42.9997 12.4574 42.9997 14.464V39.8717C42.9997 41.876 41.3757 43.5 39.369 43.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M35.7433 19.91H24.8467"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.8467 27.1667H35.7433"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.8467 34.4234H35.7433"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5901 26.714C17.3405 26.714 17.1375 26.917 17.1398 27.1667C17.1398 27.4163 17.3428 27.6193 17.5925 27.6193C17.8421 27.6193 18.0451 27.4163 18.0451 27.1667C18.0451 26.917 17.8421 26.714 17.5901 26.714"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5901 33.973C17.3405 33.973 17.1375 34.176 17.1398 34.4257C17.1398 34.6754 17.3428 34.8784 17.5925 34.8784C17.8421 34.8784 18.0451 34.6754 18.0451 34.4257C18.0451 34.176 17.8421 33.973 17.5901 33.973"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5901 19.4526C17.3404 19.4526 17.1374 19.6556 17.1398 19.9053C17.1398 20.155 17.3428 20.358 17.5924 20.358C17.8421 20.358 18.0451 20.155 18.0451 19.9053C18.0474 19.658 17.8421 19.4526 17.5901 19.4526"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CardClassic({
  width = 58,
  height = 57,
  fill = 'none',
  stroke = '#363940',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 58 57"
      fill={fill}
      {...props}
    >
      <path
        d="M38.3372 21.5298L29 30.8343L25.4985 27.3329"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31.8009 18.7075C29.2912 17.9323 26.5719 18.2394 24.2984 19.5548C21.3699 21.0937 19.3524 23.9386 18.8688 27.2114C18.2796 32.6668 22.1134 37.6102 27.5439 38.3971C32.9743 39.1841 38.0537 35.5322 39.0372 30.1339"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="7.99121"
        y="7.49121"
        width="42.0175"
        height="42.0175"
        rx="5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CardModern({
  width = 58,
  height = 57,
  fill = 'none',
  stroke = '#363940',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 58 57"
      fill={fill}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M32.8734 43.7176H41.1348C41.8923 43.7176 42.5747 43.26 42.8624 42.5593C43.15 41.8585 42.9859 41.0534 42.4468 40.5212L27.511 25.7754C26.9751 25.2463 26.1737 25.0909 25.4789 25.3813C24.784 25.6717 24.3315 26.3511 24.3315 27.1043V47.6374C24.3315 48.3891 24.7822 49.0675 25.4751 49.3589C26.168 49.6502 26.9681 49.4978 27.5053 48.972L32.8734 43.7176Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.3284 30.8343H12.6598C10.0814 30.8343 7.99121 28.7441 7.99121 26.1657V12.1598C7.99121 9.58142 10.0814 7.49121 12.6598 7.49121H45.3401C47.9185 7.49121 50.0087 9.58142 50.0087 12.1598V26.1657C50.0087 28.7441 47.9185 30.8343 45.3401 30.8343H43.0058"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CardSquare({
  width = 57,
  height = 57,
  fill = 'none',
  stroke = '#363940',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 57 57"
      fill={fill}
      {...props}
    >
      <rect x="9.33301" y="9.5" width="38" height="38" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

export function CardRounded({
  width = 42,
  height = 41,
  fill = 'none',
  stroke = '#363940',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 42 41"
      fill={fill}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M35.973 39.75H6.027C3.66333 39.75 1.75 37.8343 1.75 35.473V5.527C1.75 3.16333 3.66567 1.25 6.027 1.25H35.9707C38.3343 1.25 40.2477 3.16567 40.2477 5.527V35.4707C40.25 37.8343 38.3343 39.75 35.973 39.75Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CardCircle({
  width = 45,
  height = 45,
  fill = 'none',
  stroke = '#363940',
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 45 45"
      fill={fill}
      {...props}
    >
      <path
        d="M37.5152 7.65076C45.7162 15.8518 45.7162 29.1482 37.5152 37.3492C29.3142 45.5502 16.0177 45.5502 7.81678 37.3492C-0.384238 29.1482 -0.384238 15.8517 7.81678 7.65076C16.0178 -0.550253 29.3142 -0.550253 37.5152 7.65076"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function WarningTwo({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="25"
      viewBox="0 0 24 25"
      fill="none"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.0288 4.63919L21.6878 18.0432C22.5778 19.6012 21.4528 21.5402 19.6588 21.5402H4.34076C2.54576 21.5402 1.42076 19.6012 2.31176 18.0432L9.97076 4.63919C10.8678 3.06819 13.1318 3.06819 14.0288 4.63919Z"
        fill="currentColor"
      />
      <path d="M12 13.6189V9.87891" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11.999 16.625C11.861 16.625 11.749 16.737 11.75 16.875C11.75 17.013 11.862 17.125 12 17.125C12.138 17.125 12.25 17.013 12.25 16.875C12.25 16.737 12.138 16.625 11.999 16.625"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Translate({ width = 19, height = 18, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 19 18" fill="none" {...props}>
      <path
        d="M5 1V4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 17L14 8L10 17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.89 15H17.11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1 12C5.095 11.676 8.676 8.095 9.001 4H1.001"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 12C6.441 11.798 4.202 9.559 4 7"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ContentChange({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 15L15.5 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 15L15.5 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.7 13.6H18.3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 4H10C8.895 4 8 4.895 8 6C8 4.895 7.105 4 6 4H5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 20H10C8.895 20 8 19.105 8 18C8 19.105 7.105 20 6 20H5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 18V6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function VideoFile({ width = 22, height = 22, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 22 22" fill="none" {...props}>
      <rect width="22" height="22" rx="4.69793" fill="#FF6964" />
      <path
        d="M11.047 16.9193V5.17447M8.11077 16.9193V13.9831M8.11077 8.11067V5.17447M13.9832 16.9193V13.9831M13.9832 8.11067V5.17447M5.17456 8.11067H16.9194M5.17456 13.9831H16.9194M16.9194 14.1005V7.99323C16.9194 7.00657 16.9194 6.51324 16.7274 6.13639C16.5585 5.8049 16.289 5.53539 15.9575 5.36649C15.5806 5.17447 15.0873 5.17447 14.1006 5.17447L7.99332 5.17447C7.00666 5.17447 6.51333 5.17447 6.13648 5.36649C5.80499 5.53539 5.53548 5.8049 5.36658 6.13639C5.17456 6.51324 5.17456 7.00657 5.17456 7.99323L5.17456 14.1005C5.17456 15.0872 5.17456 15.5805 5.36658 15.9574C5.53548 16.2889 5.80499 16.5584 6.13648 16.7273C6.51333 16.9193 7.00666 16.9193 7.99332 16.9193H14.1006C15.0873 16.9193 15.5806 16.9193 15.9575 16.7273C16.289 16.5584 16.5585 16.2889 16.7274 15.9574C16.9194 15.5805 16.9194 15.0872 16.9194 14.1005Z"
        stroke="white"
        strokeWidth="0.880862"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FileIcon({ width = 22, height = 22, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 22 22" fill="none" {...props}>
      <rect width="22" height="21.5108" rx="4.69793" fill="#7094F2" />
      <path
        d="M16.3384 10.1358L11.0793 15.2111C9.88335 16.3653 7.94428 16.3653 6.7483 15.2111C5.55232 14.057 5.55232 12.1857 6.7483 11.0315L12.0074 5.95615C12.8047 5.18669 14.0974 5.18669 14.8948 5.95615C15.6921 6.72561 15.6921 7.97315 14.8948 8.7426L9.8419 13.6189C9.44324 14.0036 8.79688 14.0036 8.39822 13.6189C7.99956 13.2342 7.99956 12.6104 8.39822 12.2257L12.8324 7.94647"
        stroke="white"
        strokeWidth="0.844422"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AudioFile({ width = 22, height = 22, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 22 22" fill="none" {...props}>
      <rect width="22" height="21.5108" rx="4.69793" fill="#4457FF" />
      <path
        d="M9.06665 14.133V7.57774C9.06665 7.30666 9.06665 7.17112 9.11597 7.06119C9.15944 6.96429 9.22944 6.88166 9.31788 6.82285C9.41821 6.75613 9.5519 6.73385 9.81929 6.68928L14.7732 5.86363C15.1341 5.80349 15.3145 5.77342 15.4551 5.82564C15.5785 5.87147 15.6819 5.95909 15.7474 6.07326C15.822 6.20337 15.822 6.38628 15.822 6.75209V13.0072M9.06665 14.133C9.06665 15.0658 8.31053 15.8219 7.37781 15.8219C6.44509 15.8219 5.68896 15.0658 5.68896 14.133C5.68896 13.2003 6.44509 12.4442 7.37781 12.4442C8.31053 12.4442 9.06665 13.2003 9.06665 14.133ZM15.822 13.0072C15.822 13.9399 15.0659 14.696 14.1332 14.696C13.2005 14.696 12.4443 13.9399 12.4443 13.0072C12.4443 12.0744 13.2005 11.3183 14.1332 11.3183C15.0659 11.3183 15.822 12.0744 15.822 13.0072Z"
        stroke="white"
        strokeWidth="0.844422"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ImageFile({ width = 22, height = 22, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 22 22" fill="none" {...props}>
      <rect width="22.507" height="22" rx="4.69793" fill="#66B94C" />
      <path
        d="M6.49214 16.0913L10.3401 12.2433C10.5711 12.0123 10.6866 11.8968 10.8198 11.8535C10.937 11.8154 11.0632 11.8154 11.1803 11.8535C11.3135 11.8968 11.429 12.0123 11.66 12.2433L15.4824 16.0656M12.1667 12.75L13.8401 11.0766C14.0711 10.8456 14.1866 10.7301 14.3198 10.6868C14.437 10.6488 14.5632 10.6488 14.6803 10.6868C14.8135 10.7301 14.929 10.8456 15.16 11.0766L16.8334 12.75M9.83341 9.25C9.83341 9.89433 9.31108 10.4167 8.66675 10.4167C8.02242 10.4167 7.50008 9.89433 7.50008 9.25C7.50008 8.60567 8.02242 8.08333 8.66675 8.08333C9.31108 8.08333 9.83341 8.60567 9.83341 9.25ZM7.96675 16.25H14.0334C15.0135 16.25 15.5036 16.25 15.8779 16.0593C16.2072 15.8915 16.4749 15.6238 16.6427 15.2945C16.8334 14.9201 16.8334 14.4301 16.8334 13.45V8.55C16.8334 7.56991 16.8334 7.07986 16.6427 6.70552C16.4749 6.37623 16.2072 6.10852 15.8779 5.94074C15.5036 5.75 15.0135 5.75 14.0334 5.75H7.96675C6.98666 5.75 6.49661 5.75 6.12226 5.94074C5.79298 6.10852 5.52527 6.37623 5.35749 6.70552C5.16675 7.07986 5.16675 7.56991 5.16675 8.55V13.45C5.16675 14.4301 5.16675 14.9201 5.35749 15.2945C5.52527 15.6238 5.79298 15.8915 6.12226 16.0593C6.49661 16.25 6.98666 16.25 7.96675 16.25Z"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function HtmlFile({ width = 22, height = 22, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 22 22" fill="none" {...props}>
      <rect width="22.507" height="22" rx="4.69793" fill="#61666D" />
      <path
        d="M12.3294 6.33334L10.1775 15.6667"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.8804 8.66666L17.2982 11L14.8804 13.3333"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.62681 13.3333L5.20898 11L7.62681 8.66666"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CompactedFile({ width = 23, height = 22, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 23 22" fill="none" {...props}>
      <rect width="22.507" height="22" rx="4.69793" fill="#520BAF" />
      <path
        d="M11.2539 13.9178H12.161"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.3467 14.7928H11.2537"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.2537 13.0428H10.3467"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.2535 8.95703V16.5435"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.2539 12.1678H12.161"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.2537 11.2918H10.3467"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.2539 10.4168H12.161"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.2538 8.95751V8.95751C10.831 8.95751 10.4284 8.78339 10.1469 8.47891C9.86549 8.17444 9.73205 7.76854 9.78014 7.36318L9.91439 6.23163C9.96693 5.78974 10.3545 5.45612 10.8154 5.45605H11.6922C12.1531 5.45612 12.5407 5.78974 12.5932 6.23163L12.7275 7.36318C12.7756 7.76854 12.6421 8.17444 12.3607 8.47891C12.0793 8.78339 11.6766 8.95751 11.2538 8.95751Z"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.96066 6.04004H8.22938C6.8935 6.04004 5.81055 7.08514 5.81055 8.37434V14.2101C5.81055 15.4993 6.8935 16.5444 8.22938 16.5444H14.2765C15.6124 16.5444 16.6953 15.4993 16.6953 14.2101V8.37434C16.6953 7.08514 15.6124 6.04004 14.2765 6.04004H12.5458"
        stroke="white"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CheckboxMark({ width = 20, height = 20, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <rect width="20" height="20" rx="4" />
      <path
        d="M7.97771 14.4181C7.79254 14.6017 7.49384 14.601 7.30949 14.4166L3.7417 10.8488C3.33561 10.4428 3.34524 9.78144 3.76298 9.38735C4.16132 9.01156 4.78546 9.01788 5.17611 9.40165L7.5181 11.7024C7.58726 11.7704 7.69819 11.7701 7.76702 11.7018L13.7902 5.72746C14.1961 5.32485 14.8508 5.32515 15.2563 5.72813C15.6661 6.13536 15.6657 6.79849 15.2553 7.20518L7.97771 14.4181Z"
        fill="white"
      />
    </svg>
  )
}

export function DoubleArrows({ width = 16, height = 16, stroke = '#363940', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <path
        d="M6.66699 5.3335L4.66699 3.3335L2.66699 5.3335"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66732 12.6668V3.3335"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.33398 10.667L11.334 12.667L13.334 10.667"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3333 3.3335V12.6668"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MoveFolder({ width = 20, height = 20, stroke = '#363940', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M5 12.5L6.66667 14.1667L5 15.8333"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 14.1667H6.66667"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.16667 16.6666H15.8333C16.7538 16.6666 17.5 15.9204 17.5 14.9999V7.44992C17.5 6.52944 16.7538 5.78325 15.8333 5.78325H10.441C10.1651 5.78325 9.90714 5.64675 9.75197 5.41869L8.58113 3.69781C8.42596 3.46974 8.16797 3.33324 7.89212 3.33325H4.16667C3.24619 3.33325 2.5 4.07944 2.5 4.99992V9.99992"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FolderEdit({ width = 32, height = 32, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 32 32" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M24.5762 30.5117L30.5096 24.5783C31.1612 23.9267 31.1612 22.8717 30.5096 22.2217L27.8662 19.5783C27.2146 18.9267 26.1596 18.9267 25.5096 19.5783L19.5762 25.5117C19.2629 25.825 19.0879 26.2483 19.0879 26.69V31H23.3979C23.8396 31 24.2629 30.825 24.5762 30.5117Z"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31 14.3333V9.23333C31 7.39333 29.5083 5.9 27.6667 5.9H16.8817C16.33 5.9 15.8133 5.62667 15.5033 5.17L13.1617 1.72833C12.8517 1.27333 12.3367 1 11.785 1H4.33333C2.49167 1 1 2.49167 1 4.33333V24.3333C1 26.175 2.49167 27.6667 4.33333 27.6667H12.6667"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FolderAssets({ width = 66, height = 57, fill = '#F0F2F8', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 66 57" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.23529 0C2.00078 0 1 1.00078 1 2.2353V7.72548V8.19608V10.3921C1 11.6267 2.00078 12.6274 3.23529 12.6274H62.7647C63.9992 12.6274 65 11.6267 65 10.3921V7.72548C65 6.49096 63.9992 5.49019 62.7647 5.49019H21.1481V2.23529C21.1481 1.00078 20.1474 0 18.9129 0H3.23529Z"
        fill="#D7DDE6"
      />
      <rect
        x="0.720588"
        y="9.05384"
        width="64.5588"
        height="47.2255"
        rx="2.51471"
        strokeWidth="0.558824"
      />
    </svg>
  )
}

export function ShareArrow({ width = 12, height = 12, fill = '#F0F2F8', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 12 12" fill={fill} {...props}>
      <path
        d="M8 1.5H10.5V4"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 5L10.5 1.5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 7V9.5C9.5 10.0525 9.0525 10.5 8.5 10.5H2.5C1.9475 10.5 1.5 10.0525 1.5 9.5V3.5C1.5 2.9475 1.9475 2.5 2.5 2.5H5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ClockTime({ width = 20, height = 20, ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M2.93286 7.49901C4.0496 4.3533 7.11173 2.32497 10.4439 2.52379C13.776 2.7226 16.5752 5.10066 17.31 8.35684C18.0447 11.613 16.538 14.9627 13.6141 16.5732C10.6903 18.1837 7.05383 17.6669 4.69443 15.3056"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.49902 12.5011L10.0001 10.0001V5.83167"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.8313 7.49897H2.49658V4.16425"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
