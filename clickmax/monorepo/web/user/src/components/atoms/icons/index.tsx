import type { IconProps } from '@phosphor-icons/react'
import React from 'react'

interface SVGProps extends React.SVGProps<SVGSVGElement> {
  width?: number
  height?: number
  fill?: string
}

function Home({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 25 24" fill={fill} {...props}>
      <path
        d="M20.2171 9.61097V3.99663C20.2171 3.4444 19.7689 2.99622 19.2167 2.99622H17.3589C16.8067 2.99622 16.3585 3.4444 16.3585 3.99663V6.30359"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.49622 10.7134L11.1974 4.11268C11.9467 3.47041 13.0522 3.47041 13.8015 4.11268L21.5037 10.7134"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.78271 9.61096V19.0029C4.78271 20.1083 5.67809 21.0037 6.78355 21.0037H11.4995"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.2198 9.60999V18.9996C20.2198 20.1048 19.324 21 18.2181 21H13.4998"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9.99988 21H13.9999" strokeWidth="1.5" />
      <path
        d="M10.2499 21V15C10.2499 14.4477 10.6976 14 11.2499 14H13.7499C14.3022 14 14.7499 14.4477 14.7499 15V21"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function News({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill={fill} {...props}>
      <mask
        id="mask0_936_3692"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M19 21V21C20.105 21 21 20.105 21 19V13C21 12.448 20.552 12 20 12H17V19C17 20.105 17.895 21 19 21Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 8H13"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 11.87H13"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 16.0601H10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17 12V5C17 4.448 16.552 4 16 4H4C3.448 4 3 4.448 3 5V19C3 20.105 3.895 21 5 21H19"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_936_3692)">
        <rect width="24" height="24" fill="currentColor" />
      </g>
    </svg>
  )
}

function FolderV2({ width = 16, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill={fill} {...props}>
      <mask
        id="mask0_936_2896"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12.6667 4.62669H8.35267C8.132 4.62669 7.92533 4.51735 7.80133 4.33469L6.86467 2.95802C6.74067 2.77602 6.53467 2.66669 6.314 2.66669H3.33333C2.59667 2.66669 2 3.26335 2 4.00002V12C2 12.7367 2.59667 13.3334 3.33333 13.3334H12.6667C13.4033 13.3334 14 12.7367 14 12V5.96002C14 5.22402 13.4033 4.62669 12.6667 4.62669Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_936_2896)">
        <rect width="16" height="16" fill="#989EA4" />
      </g>
    </svg>
  )
}

function Premium({ width = 15, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill={fill} {...props}>
      <path
        d="M7.37942 0.542466C7.36461 0.562208 7.2659 0.927435 7.15732 1.35189C6.85626 2.53147 6.47129 3.45441 5.94812 4.26877C4.8179 6.01593 3.18918 7.12148 0.983016 7.63971C0.588177 7.73348 0.213079 7.82232 0.143982 7.84206C0.0156594 7.88155 -0.048502 8.02468 0.0354014 8.10858C0.0600789 8.13326 0.375951 8.21716 0.741177 8.30106C4.20589 9.07594 6.27387 11.139 7.15732 14.6876C7.33993 15.418 7.37448 15.502 7.49293 15.502C7.62619 15.502 7.63606 15.4773 7.77426 14.8702C8.58368 11.287 10.8343 8.99697 14.2348 8.30106C14.906 8.16287 14.9998 8.12832 14.9998 8.00494C14.9998 7.87168 14.9653 7.85687 14.4273 7.74829C12.5617 7.36826 11.16 6.64767 10.01 5.47796C8.98839 4.44644 8.29248 3.11879 7.83842 1.35189C7.72984 0.927435 7.63113 0.562208 7.61632 0.542466C7.60152 0.517789 7.54722 0.498047 7.49787 0.498047C7.44851 0.498047 7.39422 0.517789 7.37942 0.542466Z"
        fill="#9B7105"
      />
    </svg>
  )
}

function LineGraphic({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 21 20" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.5 5V15C19.5 17.209 17.709 19 15.5 19H5.5C3.291 19 1.5 17.209 1.5 15V5C1.5 2.791 3.291 1 5.5 1H15.5C17.709 1 19.5 2.791 19.5 5Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 10H14.809C14.62 10 14.446 10.107 14.362 10.276L12.947 13.105C12.763 13.474 12.237 13.474 12.053 13.105L8.93 6.86103C8.749 6.49903 8.235 6.49103 8.043 6.84703L6.484 9.73703C6.396 9.89903 6.227 10 6.044 10H1.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Users({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 19" fill={fill} {...props}>
      <path
        d="M13.2678 7.98223C14.2441 8.95854 14.2441 10.5415 13.2678 11.5178C12.2915 12.4941 10.7085 12.4941 9.73223 11.5178C8.75592 10.5415 8.75592 8.95854 9.73223 7.98223C10.7085 7.00592 12.2915 7.00592 13.2678 7.98223"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.7538 1.98223C19.7302 2.95854 19.7302 4.54145 18.7538 5.51776C17.7775 6.49407 16.1946 6.49407 15.2183 5.51776C14.242 4.54145 14.242 2.95854 15.2183 1.98223C16.1946 1.00592 17.7775 1.00592 18.7538 1.98223"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 9.25C19.033 9.25 20.5 9.783 21.5 10.583"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.7818 1.98223C8.75811 2.95854 8.75811 4.54145 7.7818 5.51776C6.80549 6.49407 5.22258 6.49407 4.24627 5.51776C3.26996 4.54145 3.26996 2.95854 4.24627 1.98223C5.22258 1.00592 6.80549 1.00592 7.7818 1.98223"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.5 10.583C2.5 9.783 3.967 9.25 5.5 9.25"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.0911 16.75C14.9261 15.849 13.2521 15.25 11.5001 15.25C9.74806 15.25 8.07406 15.849 6.90906 16.75"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Funnel({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 21 21" fill={fill} {...props}>
      <path
        d="M12 10.5L17.207 5.293C17.395 5.105 17.5 4.851 17.5 4.586V2C17.5 1.448 17.052 1 16.5 1H2.5C1.948 1 1.5 1.448 1.5 2V4.586C1.5 4.851 1.605 5.106 1.793 5.293L7 10.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 10.5V16.749C7 17.562 7.764 18.159 8.553 17.962L11.053 17.337C11.609 17.198 12 16.698 12 16.124V10.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FunnelButton({ width = 26, height = 26, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <path
        d="M15.501 19.0025V20.1269C15.501 20.7012 15.1098 21.2014 14.5536 21.3405L12.0525 21.9657C11.2632 22.1628 10.4989 21.5655 10.4989 20.7522V14.5006L5.2897 9.29143C5.10163 9.10435 4.99658 8.84925 4.99658 8.58414V5.99706C4.99658 5.44483 5.44477 4.99664 5.997 4.99664H20.0028C20.5551 4.99664 21.0032 5.44483 21.0032 5.99706V6.99748"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.1151 16.2683L22.3848 11.9995C22.695 11.6894 22.695 11.1862 22.3848 10.8771L21.1253 9.61755C20.8152 9.30742 20.312 9.30742 20.0029 9.61755L15.7341 13.8863C15.585 14.0354 15.501 14.2375 15.501 14.4476V16.5014H17.5538C17.7649 16.5014 17.966 16.4184 18.1151 16.2683Z"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FunnelFilter({ width = 18, height = 19, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        d="M11.5 10.5L16.707 5.293C16.895 5.105 17 4.851 17 4.586V2C17 1.448 16.552 1 16 1H2C1.448 1 1 1.448 1 2V4.586C1 4.851 1.105 5.106 1.293 5.293L6.5 10.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 10.5V16.749C6.5 17.562 7.264 18.159 8.053 17.962L10.553 17.337C11.109 17.198 11.5 16.698 11.5 16.124V10.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BookPages({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.3675 20.8958L5.36754 18.2292C4.55086 17.9569 4 17.1927 4 16.3318V5.00154C4 4.35865 4.30905 3.75495 4.83058 3.37905C5.35212 3.00315 6.02256 2.90088 6.63246 3.10418L14.6325 5.77084C15.4491 6.04307 16 6.80734 16 7.66821V18.9985C16 19.6414 15.691 20.2451 15.1694 20.621C14.6479 20.9969 13.9774 21.0991 13.3675 20.8958Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 3H18C19.1046 3 20 3.89543 20 5V16C20 17.1046 19.1046 18 18 18H16"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DivingMask({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <rect
        x="6"
        y="17"
        width="9"
        height="4"
        rx="1.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 19H18C19.6569 19 21 17.6569 21 16V3"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 6C4.34315 6 3 7.34315 3 9V11C3 12.6569 4.34315 14 6 14H7.5C9.15685 14 10.5 12.6569 10.5 11C10.5 12.6569 11.8431 14 13.5 14H15C16.6569 14 18 12.6569 18 11V9C18 7.34315 16.6569 6 15 6H6Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function New2Paper({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M17.0024 7.99834L19.008 8.0031C20.1112 8.00572 21.0041 8.90076 21.0041 10.0039V19.0029C21.0041 20.108 20.1083 21.0038 19.0032 21.0038V21.0038C17.8982 21.0038 17.0024 20.108 17.0024 19.0029V5.99751C17.0024 4.89248 16.1066 3.99667 15.0016 3.99667H4.99742C3.89239 3.99667 2.99658 4.89248 2.99658 5.99751V19.0029C2.99658 20.108 3.89239 21.0038 4.99742 21.0038H19.0032"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.501 17.0021H6.49805"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.501 14.0008H6.49805"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="6.49805"
        y="7.99832"
        width="7.00292"
        height="3.00125"
        rx="0.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Heart({ width = 20, height = 17, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 17" fill={fill} {...props}>
      <path
        d="M17.612 2.32611C17.1722 1.90569 16.65 1.57219 16.0752 1.34465C15.5005 1.11711 14.8844 1 14.2623 1C13.6401 1 13.0241 1.11711 12.4493 1.34465C11.8746 1.57219 11.3524 1.90569 10.9126 2.32611L9.99977 3.19821L9.08699 2.32611C8.19858 1.4773 6.99364 1.00044 5.73725 1.00044C4.48085 1.00044 3.27591 1.4773 2.38751 2.32611C1.4991 3.17492 1 4.32616 1 5.52656C1 6.72696 1.4991 7.87819 2.38751 8.727L3.30029 9.5991L9.99977 16L16.6992 9.5991L17.612 8.727C18.0521 8.30679 18.4011 7.80785 18.6393 7.25871C18.8774 6.70957 19 6.12097 19 5.52656C19 4.93214 18.8774 4.34355 18.6393 3.7944C18.4011 3.24526 18.0521 2.74633 17.612 2.32611V2.32611Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SingleUser({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M20 20V19.25C20 16.9028 18.0972 15 15.75 15H8.25C5.90279 15 4 16.9028 4 19.25V20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="7" r="4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Logout({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M5.99756 15.0012V18.0025C5.99756 19.66 7.34126 21.0037 8.99881 21.0037H18.0026C19.6601 21.0037 21.0038 19.66 21.0038 18.0025V5.99747C21.0038 4.33992 19.6601 2.99622 18.0026 2.99622H8.99881C7.34126 2.99622 5.99756 4.33992 5.99756 5.99747V8.99872"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.0012L15.0013 12L12 8.99872"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.99658 12H15.0016"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function UsersTeam({ width = 20, height = 17, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 17" fill={fill} {...props}>
      <path
        d="M14.0152 16.1425V14.4601C14.0152 13.5676 13.6768 12.7118 13.0744 12.0807C12.472 11.4497 11.6549 11.0952 10.803 11.0952H4.37876C3.52685 11.0952 2.70983 11.4497 2.10744 12.0807C1.50505 12.7118 1.16663 13.5676 1.16663 14.4601V16.1425"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.59104 7.72981C9.36506 7.72981 10.8032 6.22329 10.8032 4.3649C10.8032 2.50652 9.36506 1 7.59104 1C5.81703 1 4.37891 2.50652 4.37891 4.3649C4.37891 6.22329 5.81703 7.72981 7.59104 7.72981Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.8333 16.1429V14.4604C18.8328 13.7149 18.5959 12.9906 18.1598 12.4014C17.7238 11.8121 17.1133 11.3913 16.4242 11.2049"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.2122 1.10974C13.9031 1.29506 14.5155 1.71601 14.9528 2.30623C15.3902 2.89644 15.6276 3.62234 15.6276 4.36949C15.6276 5.11664 15.3902 5.84254 14.9528 6.43276C14.5155 7.02297 13.9031 7.44392 13.2122 7.62924"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DomainGlobe({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill={fill} {...props}>
      <path
        d="M1.6 7H18.4M1.6 13H18.4M8.64999 18.85L7.79156 16.4382C6.3094 12.274 6.3094 7.72597 7.79156 3.56179L8.64999 1.15M11.05 18.85L11.9084 16.4382C13.3906 12.274 13.3906 7.72596 11.9084 3.56177L11.05 1.15M10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1C14.9706 1 19 5.02944 19 10C19 14.9706 14.9706 19 10 19Z"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SupportChat({ width = 20, height = 20, fill = '', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M4.6 6.22H15.4M4.6 9.82H15.4M1 1H19V15.4H4.6L1 19V1Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function InternetGlobe({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M12.5 21C7.529 21 3.5 16.971 3.5 12C3.5 7.029 7.529 3 12.5 3C17.471 3 21.5 7.029 21.5 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4.01001 9H20.88" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.01001 15H12.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M16.5 12C16.5 9.23599 15.777 6.47199 14.333 4.05999C13.486 2.64699 11.514 2.64699 10.668 4.05999C7.77799 8.88499 7.77799 15.116 10.668 19.941C11.091 20.647 11.796 21.001 12.501 21.001"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.67 19.17L22.175 18.168C22.616 17.992 22.606 17.364 22.16 17.201L16.194 15.032C15.782 14.882 15.383 15.282 15.532 15.694L17.701 21.66C17.863 22.107 18.491 22.116 18.668 21.675L19.67 19.17Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Plus({ width = 12, height = 12, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 9 10" fill={fill} {...props}>
      <path
        d="M4.50004 1.66669V8.33335"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.83329 4.99998H1.16663"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Remove({ width = 16, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M3.3335 8H12.6668"
        stroke="#7A8696"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PlusList({ width = 16, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M8.00016 3.33325V12.6666M3.3335 7.99992H12.6668"
        stroke="#7A8696"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Settings({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.60001 10.4313L3.53201 10.574C4.22001 10.6793 4.71134 11.2953 4.66067 11.9893L4.59201 12.93C4.57201 13.204 4.72134 13.462 4.96867 13.5813L5.65801 13.9133C5.90534 14.0326 6.20067 13.988 6.40267 13.802L7.09534 13.162C7.60601 12.69 8.39401 12.69 8.90534 13.162L9.59801 13.802C9.80001 13.9886 10.0947 14.0326 10.3427 13.9133L11.0333 13.5806C11.28 13.462 11.4287 13.2046 11.4087 12.9313L11.34 11.9893C11.2893 11.2953 11.7807 10.6793 12.4687 10.574L13.4007 10.4313C13.672 10.39 13.8907 10.1866 13.952 9.91864L14.122 9.17331C14.1833 8.90531 14.0747 8.62731 13.848 8.47264L13.07 7.93997C12.496 7.54664 12.3207 6.77864 12.6673 6.17531L13.1373 5.35797C13.274 5.11997 13.2513 4.82197 13.08 4.60731L12.6033 4.00931C12.432 3.79464 12.1467 3.70597 11.884 3.78664L10.9827 4.06264C10.3167 4.26664 9.60667 3.92464 9.35067 3.27731L9.00534 2.40197C8.90401 2.14597 8.65667 1.97797 8.38134 1.97864L7.61734 1.98064C7.34201 1.98131 7.09534 2.15064 6.99534 2.40731L6.65867 3.27264C6.40534 3.92397 5.69201 4.26864 5.02401 4.06331L4.08534 3.77531C3.82201 3.69397 3.53534 3.78331 3.36401 3.99931L2.89067 4.59797C2.71934 4.81464 2.69867 5.11331 2.83801 5.35131L3.31867 6.17064C3.67267 6.77464 3.49934 7.54997 2.92201 7.94531L2.15334 8.47197C1.92667 8.62731 1.81801 8.90531 1.87934 9.17264L2.04934 9.91797C2.11001 10.1866 2.32867 10.39 2.60001 10.4313V10.4313Z"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.27733 6.72266C9.98266 7.428 9.98266 8.572 9.27733 9.27733C8.572 9.98266 7.428 9.98266 6.72266 9.27733C6.01733 8.572 6.01733 7.428 6.72266 6.72266C7.428 6.01733 8.572 6.01733 9.27733 6.72266"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Lifebuoy({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 25 24" fill={fill} {...props}>
      <path
        d="M20.0601 7.11902C21.9801 10.089 21.9791 13.913 20.0611 16.882"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.0476 8.45248C18.0068 10.4117 18.0068 13.5883 16.0476 15.5476C14.0883 17.5068 10.9117 17.5068 8.95248 15.5476C6.99322 13.5883 6.99322 10.4117 8.95248 8.45248C10.9117 6.49322 14.0883 6.49322 16.0476 8.45248"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.821 7.55106L17.405 4.41206C17.781 3.95506 18.469 3.92206 18.888 4.34006L20.161 5.61306C20.58 6.03206 20.546 6.72006 20.089 7.09606L16.95 9.68006"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.179 16.4489L7.59499 19.5879C7.21899 20.0449 6.53099 20.0779 6.11199 19.6599L4.83899 18.3869C4.41999 17.9679 4.45399 17.2799 4.91099 16.9039L8.04999 14.3199"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.05096 9.67899L4.91096 7.09499C4.45396 6.71899 4.42096 6.03099 4.83896 5.61199L6.11196 4.33899C6.53096 3.91999 7.21896 3.95399 7.59496 4.41099L10.179 7.54999"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.9489 14.321L20.0879 16.905C20.5449 17.281 20.5779 17.969 20.1599 18.388L18.8869 19.661C18.4679 20.08 17.7799 20.046 17.4039 19.589L14.8199 16.45"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.382 19.5611C14.413 21.4791 10.588 21.4801 7.61902 19.5601"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.93899 7.11804C3.02099 10.087 3.01999 13.911 4.93999 16.881"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.381 4.43999C14.411 2.51999 10.587 2.52099 7.61804 4.43899"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Close({ width = 10, height = 10, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 10 10" fill={fill} {...props}>
      <path d="M1 1L9 9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 1L1 9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Duplicate({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.66669 4V9.33333C4.66669 10.4379 5.56212 11.3333 6.66669 11.3333H12C13.1046 11.3333 14 10.4379 14 9.33333V4C14 2.89543 13.1046 2 12 2H6.66669C5.56212 2 4.66669 2.89543 4.66669 4Z"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3333 11.3334V12C11.3333 13.1046 10.4379 14 9.33333 14H4C2.89543 14 2 13.1046 2 12V6.66669C2 5.56212 2.89543 4.66669 4 4.66669H4.66667"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.33388 7.99998V5.33331"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8 6.6661H10.6667" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronRight({ width = 6, height = 11, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 6 11" fill={fill} {...props}>
      <path d="M1 9.5L5 5.5L1 1.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const ChevronDown = React.forwardRef<SVGSVGElement, SVGProps>(
  ({ width = 10, height = 6, fill = 'none', ...props }, forwardRef) => {
    return (
      <svg width={width} height={height} viewBox="0 0 10 6" fill={fill} {...props} ref={forwardRef}>
        <path d="M1 1L5 5L9 1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
)
ChevronDown.displayName = 'ChevronDown'

function Check({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      strokeWidth="1.5"
      stroke="currentColor"
      fill={fill}
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  )
}

function ExclamationTriangle({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.029 4.13894L21.688 17.5429C22.578 19.1009 21.453 21.0399 19.659 21.0399H4.34101C2.54601 21.0399 1.42101 19.1009 2.31201 17.5429L9.97101 4.13894C10.868 2.56794 13.132 2.56794 14.029 4.13894Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 13.1199V9.37988"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.999 16.125C11.861 16.125 11.749 16.237 11.75 16.375C11.75 16.513 11.862 16.625 12 16.625C12.138 16.625 12.25 16.513 12.25 16.375C12.25 16.237 12.138 16.125 11.999 16.125"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Search({ width = 16, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M11.7138 2.8382C14.1647 5.28913 14.1647 9.26287 11.7138 11.7138C9.26287 14.1647 5.28913 14.1647 2.8382 11.7138C0.387267 9.26287 0.387267 5.28913 2.8382 2.8382C5.28913 0.387267 9.26287 0.387267 11.7138 2.8382"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M15 15L11.71 11.71" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ArrowRight({ width = 16, height = 12, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 12" fill={fill} {...props}>
      <path d="M15 6H1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 11L15 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 1L15 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ArrowRightv2({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <g id="Group">
        <g id="Group_2">
          <path
            id="Path"
            d="M4.48001 11.98H19.47"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            id="Path_2"
            d="M13.483 5.98779L19.52 11.9998L13.483 18.0118"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  )
}

function InfoCircle({ width = 24, height = 24, fill = 'none', stroke = '#7A8696', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 17.5V17.5C5.8575 17.5 2.5 14.1425 2.5 10V10C2.5 5.8575 5.8575 2.5 10 2.5V2.5C14.1425 2.5 17.5 5.8575 17.5 10V10C17.5 14.1425 14.1425 17.5 10 17.5Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.99884 6.66732C9.88384 6.66732 9.79051 6.76065 9.79134 6.87565C9.79134 6.99065 9.88468 7.08398 9.99968 7.08398C10.1147 7.08398 10.208 6.99065 10.208 6.87565C10.208 6.76065 10.1147 6.66732 9.99884 6.66732"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.99967 10V14.1667"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function HelpBalloon({ width = 26, height = 26, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <path
        d="M10.6848 10.6847C10.9218 9.66314 11.8523 8.95484 12.9001 8.99832C14.0727 8.93337 15.078 9.82697 15.151 10.9992C15.151 12.5037 13.0001 13 13.0001 14.0004"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.1253 16.7517C13.1252 16.8207 13.0692 16.8766 13.0002 16.8766C12.9311 16.8766 12.8752 16.8206 12.8752 16.7516C12.8751 16.6826 12.931 16.6266 13 16.6265C13.0333 16.6265 13.0651 16.6396 13.0886 16.6631C13.1121 16.6866 13.1253 16.7185 13.1253 16.7517"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.62861 18.1604C2.94551 14.3307 3.63502 9.08534 7.21672 6.07913C10.7984 3.07293 16.0839 3.30335 19.3903 6.60985C22.6968 9.91634 22.9273 15.2018 19.9211 18.7835C16.9149 22.3652 11.6695 23.0547 7.8398 20.3716L4.99688 21.0033L5.62861 18.1604Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ServerError({ width = 26, height = 26, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <path
        d="M18.0022 16.8167V14.981"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.0026 18.9026C17.9753 18.9026 17.9531 18.9247 17.9531 18.9521V18.9526C17.9531 18.9802 17.9755 19.0026 18.0031 19.0026C18.0308 19.0026 18.0532 18.9802 18.0532 18.9526C18.0532 18.925 18.0308 18.9026 18.0031 18.9026H18.0026"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.0021 22.0039C15.2395 22.0039 13 19.7644 13 17.0018C13 14.2393 15.2395 11.9998 18.0021 11.9998C20.7647 11.9998 23.0042 14.2393 23.0042 17.0018C23.0042 18.3285 22.4772 19.6008 21.5391 20.5388C20.601 21.4769 19.3287 22.0039 18.0021 22.0039"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.17498 8.82169C8.27272 8.91943 8.27272 9.07789 8.17498 9.17563C8.07724 9.27337 7.91878 9.27337 7.82104 9.17563C7.7233 9.07789 7.7233 8.91943 7.82104 8.82169C7.91887 8.72418 8.07715 8.72418 8.17498 8.82169"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.1772 8.82169C13.2749 8.91943 13.2749 9.07789 13.1772 9.17563C13.0794 9.27337 12.921 9.27337 12.8232 9.17563C12.7255 9.07789 12.7255 8.91943 12.8232 8.82169C12.9211 8.72418 13.0793 8.72418 13.1772 8.82169"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.1791 8.82169C18.2769 8.91943 18.2769 9.07789 18.1791 9.17563C18.0814 9.27337 17.9229 9.27337 17.8252 9.17563C17.7275 9.07789 17.7275 8.91943 17.8252 8.82169C17.923 8.72418 18.0813 8.72418 18.1791 8.82169"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.99884 14.0005H5.99717C5.46647 14.0007 4.95747 13.7899 4.58221 13.4146C4.20695 13.0394 3.99634 12.5304 3.99634 11.9997V5.99717C3.99634 5.46647 4.20695 4.95747 4.58221 4.58221C4.95747 4.20695 5.46647 3.99619 5.99717 3.99634H20.003C20.5337 3.99619 21.0427 4.20695 21.418 4.58221C21.7932 4.95747 22.0038 5.46647 22.0038 5.99717V8.99842"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SecurityGlobe({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path d="M3.51392 9H20.539" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M12.0056 21C9.79338 21 8 16.9706 8 12C8 7.02943 9.79338 3 12.0056 3"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.0001 15H3.51416"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 11C20.4726 6.43179 16.5986 2.9882 12 3.00003"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 11C15.7772 6.50055 14.0722 3 12 3"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14 17.4948C14 19.1783 16.1184 20.4245 17.0607 20.8957C17.3373 21.0349 17.6635 21.0348 17.9399 20.8953C18.8826 20.4238 21 19.1806 21 17.4948V15.0978C20.9919 14.8363 20.7878 14.6229 20.5268 14.6034C19.6406 14.5221 18.7924 14.2049 18.0702 13.6847C17.73 13.4384 17.27 13.4384 16.9298 13.6847C16.2077 14.2049 15.3594 14.5221 14.4732 14.6034C14.2122 14.6229 14.0081 14.8362 14 15.0978L14 17.4948Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Like({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M8 20.25V9.81608C8 9.44596 8.1027 9.08311 8.29668 8.76789L11.3125 3.86722C11.7299 3.18886 12.5696 2.7426 13.22 3.20243C14.9667 4.43735 14.0906 7.69822 12.8214 9.76414C12.6937 9.97205 12.8389 10.25 13.083 10.25H20.0756C20.3554 10.25 20.6396 10.3005 20.8763 10.4497C23.5711 12.1481 20.799 17.1067 18.5886 20.3929C18.2243 20.9344 17.6113 21.25 16.9587 21.25H9C8.44772 21.25 8 20.8023 8 20.25Z"
        strokeWidth="1.5"
      />
      <path
        d="M3 10.25H4C4.55228 10.25 5 10.6977 5 11.25V20.25C5 20.8023 4.55228 21.25 4 21.25H3C2.44772 21.25 2 20.8023 2 20.25V11.25C2 10.6977 2.44772 10.25 3 10.25Z"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function LinkCheckmarkCircle({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M13.0005 20.9418C12.6686 20.983 12.3345 21.0038 12.0001 21.0038C7.02745 21.0038 2.99634 16.9727 2.99634 12.0001C2.99634 7.02745 7.02745 2.99634 12.0001 2.99634C16.9727 2.99634 21.0038 7.02745 21.0038 12.0001C21.0038 12.3345 20.983 12.6686 20.9418 13.0005"
        stroke="#19A738"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.0034 17.0022L17.5023 19.5032L16.0017 18.0026"
        stroke="#19A738"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.0456 15.1363C11.8904 16.2901 10.019 16.2901 8.86384 15.1363V15.1363C7.7101 13.9812 7.7101 12.1098 8.86384 10.9546"
        stroke="#19A738"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.9546 8.86384C12.1098 7.7101 13.9812 7.7101 15.1363 8.86384V8.86384C16.2901 10.019 16.2901 11.8904 15.1363 13.0456"
        stroke="#19A738"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.9998 13.0006L13.0006 10.9998"
        stroke="#19A738"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Google({ width = 20, height = 20 }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M20 10.2222C20 9.40004 19.9319 8.80004 19.7846 8.17783H10.2041V11.8889H15.8276C15.7143 12.8111 15.1021 14.2 13.7415 15.1333L13.7224 15.2575L16.7516 17.5573L16.9615 17.5778C18.8889 15.8333 20 13.2667 20 10.2222"
        fill="#4285F4"
      />
      <path
        d="M10.204 20C12.9591 20 15.272 19.1111 16.9614 17.5778L13.7414 15.1333C12.8798 15.7222 11.7233 16.1333 10.204 16.1333C7.50565 16.1333 5.21542 14.3889 4.39901 11.9778L4.27935 11.9877L1.12957 14.3766L1.08838 14.4888C2.76636 17.7555 6.21308 20 10.204 20Z"
        fill="#34A853"
      />
      <path
        d="M4.39905 11.9777C4.18363 11.3555 4.05896 10.6888 4.05896 9.99997C4.05896 9.31104 4.18363 8.6444 4.38771 8.02218L4.38201 7.88967L1.19275 5.4624L1.08841 5.51104C0.396829 6.86661 0 8.38886 0 9.99997C0 11.6111 0.396829 13.1332 1.08841 14.4888L4.39905 11.9777"
        fill="#FBBC05"
      />
      <path
        d="M10.204 3.86663C12.1201 3.86663 13.4126 4.67774 14.1496 5.35556L17.0294 2.6C15.2607 0.988891 12.9591 0 10.204 0C6.21308 0 2.76636 2.24442 1.08838 5.51106L4.38768 8.0222C5.21542 5.6111 7.50565 3.86663 10.204 3.86663"
        fill="#EB4335"
      />
    </svg>
  )
}

function Apple({ width = 20, height = 20, ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 21 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <mask
        id="mask0_1269_24139"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="2"
        y="0"
        width="17"
        height="20"
      >
        <path
          d="M18.432 6.818C18.3123 6.908 16.1988 8.062 16.1988 10.628C16.1988 13.596 18.8881 14.646 18.9686 14.672C18.9562 14.736 18.5413 16.11 17.5507 17.51C16.6673 18.742 15.7448 19.972 14.3413 19.972C12.9379 19.972 12.5767 19.182 10.9566 19.182C9.37771 19.182 8.81633 19.998 7.5326 19.998C6.24886 19.998 5.35314 18.858 4.32326 17.458C3.13034 15.814 2.1665 13.26 2.1665 10.836C2.1665 6.948 4.77525 4.886 7.34272 4.886C8.70695 4.886 9.84414 5.754 10.7007 5.754C11.5159 5.754 12.7872 4.834 14.3393 4.834C14.9275 4.834 17.0409 4.886 18.432 6.818ZM13.6025 3.188C14.2443 2.45 14.6984 1.426 14.6984 0.402C14.6984 0.26 14.686 0.116 14.6592 0C13.6149 0.038 12.3724 0.674 11.6232 1.516C11.035 2.164 10.486 3.188 10.486 4.226C10.486 4.382 10.5128 4.538 10.5252 4.588C10.5913 4.6 10.6986 4.614 10.8059 4.614C11.7429 4.614 12.9214 4.006 13.6025 3.188Z"
          fill="black"
        />
      </mask>
      <g mask="url(#mask0_1269_24139)">
        <rect width="20" height="20" transform="matrix(-1 0 0 1 19.8018 0)" fill="#2C2E38" />
      </g>
    </svg>
  )
}

function Facebook({ width = 20, height = 20 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      fill="#0d6efd"
      className="bi bi-facebook"
      viewBox="0 0 16 16"
    >
      <path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951z" />
    </svg>
  )
}

function Filter({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 19" fill={fill} {...props}>
      <path
        d="M11.5011 15.0025V16.127C11.5011 16.7012 11.1099 17.2014 10.5537 17.3405L8.05264 17.9657C7.26331 18.1628 6.499 17.5656 6.499 16.7522V10.5006L1.28983 5.29146C1.10175 5.10438 0.996704 4.84928 0.996704 4.58417V1.99709C0.996704 1.44486 1.44489 0.996674 1.99712 0.996674H16.003C16.5552 0.996674 17.0034 1.44486 17.0034 1.99709V2.99751"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.1152 12.2684L18.385 7.9996C18.6951 7.68947 18.6951 7.18626 18.385 6.87713L17.1254 5.61761C16.8153 5.30748 16.3121 5.30748 16.003 5.61761L11.7342 9.88638C11.5851 10.0354 11.5011 10.2375 11.5011 10.4476V12.5015H13.554C13.765 12.5015 13.9661 12.4184 14.1152 12.2684Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FiltersV2({ width = 20, height = 20, fill = 'none', stroke = '#363940', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill={fill} {...props}>
      <path
        d="M6.76776 4.06561C7.74407 5.04191 7.74407 6.62483 6.76776 7.60114C5.79146 8.57745 4.20854 8.57745 3.23223 7.60114C2.25592 6.62483 2.25592 5.04191 3.23223 4.06561C4.20854 3.0893 5.79146 3.0893 6.76776 4.06561"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.6667 5.83341H7.5"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.7678 12.399C17.7441 13.3753 17.7441 14.9582 16.7678 15.9345C15.7915 16.9108 14.2085 16.9108 13.2322 15.9345C12.2559 14.9582 12.2559 13.3753 13.2322 12.399C14.2085 11.4227 15.7915 11.4227 16.7678 12.399"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.33331 14.1667H12.5"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FiltersV3({ width = 16, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <mask
        id="mask0_11625_7149"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <path
          d="M12 3.33333H14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 3.33333H9.33333"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.66663 8.00002H14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 8.00002H4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 12.6666H14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 12.6666H9.33333"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.6095 2.39052C12.1302 2.91122 12.1302 3.75544 11.6095 4.27614C11.0888 4.79684 10.2446 4.79684 9.7239 4.27614C9.2032 3.75545 9.2032 2.91122 9.7239 2.39052C10.2446 1.86983 11.0888 1.86983 11.6095 2.39052"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.27614 7.05721C6.79684 7.57791 6.79684 8.42213 6.27614 8.94283C5.75545 9.46353 4.91122 9.46353 4.39052 8.94283C3.86983 8.42213 3.86983 7.57791 4.39052 7.05721C4.91122 6.53651 5.75544 6.53651 6.27614 7.05721"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.6095 11.7238C12.1302 12.2445 12.1302 13.0888 11.6095 13.6095C11.0888 14.1302 10.2446 14.1302 9.7239 13.6095C9.2032 13.0888 9.2032 12.2445 9.7239 11.7238C10.2446 11.2031 11.0888 11.2031 11.6095 11.7238"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_11625_7149)">
        <rect width="16" height="16" fill="white" />
      </g>
    </svg>
  )
}

function Pages({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 18 20"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11 19H3C1.895 19 1 18.105 1 17V7C1 5.895 1.895 5 3 5H11C12.105 5 13 5.895 13 7V17C13 18.105 12.105 19 11 19Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 15H15C16.105 15 17 14.105 17 13V3C17 1.895 16.105 1 15 1H7C5.895 1 5 1.895 5 3V5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5 10H9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 14H9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SquarePages({ width = 16, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 20" fill={fill} {...props}>
      <path
        d="M4.5 8.2H11.5M4.5 11.8H11.5M1 1V19H15V1H8H1Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ExclamationCircle({ width = 16, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} fill={fill} viewBox="0 0 16 16" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 14V14C4.686 14 2 11.314 2 8V8C2 4.686 4.686 2 8 2V2C11.314 2 14 4.686 14 8V8C14 11.314 11.314 14 8 14Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.99967 11.3333V8H7.33301"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.83267 5.33329C7.74067 5.33329 7.666 5.40796 7.66667 5.49996C7.66667 5.59196 7.74134 5.66663 7.83334 5.66663C7.92534 5.66663 8 5.59196 8 5.49996C8 5.40796 7.92534 5.33329 7.83267 5.33329"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Shield({ width = 72, height = 72, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 72 72" fill={fill} {...props}>
      <path
        d="M30 36L34.5 40.5L43.5 31.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.5 32.301C10.5 45.5776 18.7416 57.4595 31.1768 62.1107L31.267 62.1444C34.3196 63.2862 37.6822 63.2851 40.734 62.1414L40.8071 62.114C53.2535 57.4496 61.5 45.5526 61.5 32.2609V21.0907C61.5 18.4661 59.7941 16.1461 57.2888 15.3635L37.7888 9.27286C36.624 8.90905 35.376 8.90905 34.2112 9.27286L14.7112 15.3634C12.2059 16.1459 10.5 18.4659 10.5 21.0905V32.301Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Devices({ width = 72, height = 63, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 72 63" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M43.5042 26.6639C43.5042 23.4422 46.1158 20.8305 49.3375 20.8305H66.0139C69.2355 20.8305 71.8472 23.4422 71.8472 26.6639V56.6791C71.8472 59.9008 69.2355 62.5125 66.0139 62.5125H49.3375C46.1158 62.5125 43.5042 59.9008 43.5042 56.6791V26.6639ZM49.3375 25.8305C48.8772 25.8305 48.5042 26.2036 48.5042 26.6639V56.6791C48.5042 57.1394 48.8772 57.5125 49.3375 57.5125H66.0139C66.4741 57.5125 66.8472 57.1394 66.8472 56.6791V26.6639C66.8472 26.2036 66.4741 25.8305 66.0139 25.8305H49.3375Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.32228 5.8222C7.01956 5.8222 5.15283 7.68893 5.15283 9.99165V40.0042C5.15283 42.3069 7.01956 44.1736 9.32228 44.1736H46.0042C47.3849 44.1736 48.5042 45.2929 48.5042 46.6736C48.5042 48.0543 47.3849 49.1736 46.0042 49.1736H9.32228C4.25813 49.1736 0.152832 45.0683 0.152832 40.0042V9.99165C0.152832 4.92751 4.25813 0.822205 9.32228 0.822205H56.0084C61.0725 0.822205 65.1778 4.9275 65.1778 9.99165V23.3305C65.1778 24.7113 64.0585 25.8305 62.6778 25.8305C61.2971 25.8305 60.1778 24.7113 60.1778 23.3305V9.99165C60.1778 7.68893 58.3111 5.8222 56.0084 5.8222H9.32228Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.4917 56.6778C13.4917 55.2971 14.611 54.1778 15.9917 54.1778H36C37.3807 54.1778 38.5 55.2971 38.5 56.6778C38.5 58.0585 37.3807 59.1778 36 59.1778H15.9917C14.611 59.1778 13.4917 58.0585 13.4917 56.6778Z"
      />
    </svg>
  )
}

function PencilRuler({ width = 80, height = 80, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 80 80" fill={fill} {...props}>
      <path
        d="M20.0001 33.3333L12.7614 26.0947C9.07953 22.4128 9.07953 16.4433 12.7614 12.7614V12.7614C14.5295 10.9933 16.9276 9.99997 19.4281 9.99997C21.9286 9.99997 24.3266 10.9933 26.0948 12.7614L33.3334 20"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.6667 30L30.0001 16.6667"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M60.0001 46.6667L65.6964 52.363C66.6271 53.2937 67.2615 54.4791 67.5196 55.7697L69.9667 68.0055C70.076 68.552 69.905 69.1169 69.511 69.5109C69.1169 69.9049 68.552 70.076 68.0056 69.9667L55.7697 67.5195C54.4791 67.2614 53.2937 66.627 52.363 65.6964L46.6667 60"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M59.2001 35.8667L26.0667 69C24.7315 70.3334 22.5686 70.3334 21.2334 69L11.0001 58.7667C9.66665 57.4314 9.66665 55.2685 11.0001 53.9333L53.9334 11C55.2686 9.66659 57.4315 9.66659 58.7667 11L69.0001 21.2333C70.3335 22.5685 70.3335 24.7314 69.0001 26.0667L59.2001 35.8667Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M50.4045 22.1201L46.6089 18.3245"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42.6429 33.2149L37.1807 27.7526"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31.5483 40.9763L27.7527 37.1807"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23.7867 52.0711L18.3245 46.6088"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Ordination({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      width="12"
      height="21"
      viewBox="0 0 12 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <mask id="mask0_1921_36505" maskUnits="userSpaceOnUse" x="-2" y="0" width="14" height="14">
        <path
          d="M7.33366 8.16665L5.00033 5.83331L2.66699 8.16665"
          stroke="#788CA0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_1921_36505)">
        <rect x="-2" width="14" height="14" fill="#374151" />
      </g>
      <mask id="mask1_1921_36505" maskUnits="userSpaceOnUse" x="-2" y="7" width="14" height="14">
        <path
          d="M2.66699 12.8333L5.00033 15.1666L7.33366 12.8333"
          stroke="#788CA0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask1_1921_36505)">
        <rect x="-2" y="7" width="14" height="14" fill="#363940" />
      </g>
    </svg>
  )
}

function Options({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} fill={fill} viewBox="0 0 5 18" {...props}>
      <circle cx="2.7875" cy="2.83737" r="1.9125" />
      <circle cx="2.7875" cy="9.21243" r="1.9125" />
      <circle cx="2.7875" cy="15.5874" r="1.9125" />
    </svg>
  )
}

function Inactive({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 14C3.13367 14 0 10.8663 0 7C0 3.13367 3.13367 0 7 0C10.8663 0 14 3.13367 14 7C14 10.8663 10.8663 14 7 14Z"
      />
      <path d="M10 7L4 7" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function List({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.25 16.2453H13.125C14.1605 16.2453 15 15.3795 15 14.3114V6.47624C15 5.86074 14.7629 5.27045 14.341 4.83522L12.5622 3.00053C12.1403 2.56531 11.568 2.3208 10.9712 2.3208H5.625C4.58947 2.3208 3.75 3.18667 3.75 4.25476V14.6982C3.75 15.5526 4.42157 16.2453 5.25 16.2453Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.9823 6.18864H12.375C11.7537 6.18864 11.25 5.66912 11.25 5.02826V2.33899"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 9.28303H9.1875" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 12.3773H9.1875" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M6.75 9.18633C6.69822 9.18633 6.65625 9.22963 6.65625 9.28303C6.65625 9.33644 6.69822 9.37973 6.75 9.37973C6.80178 9.37973 6.84375 9.33644 6.84375 9.28303C6.84375 9.22963 6.80178 9.18633 6.75 9.18633"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.75 12.2806C6.69822 12.2806 6.65625 12.3239 6.65625 12.3773C6.65625 12.4307 6.69822 12.474 6.75 12.474C6.80178 12.474 6.84375 12.4307 6.84375 12.3773C6.84375 12.3239 6.80178 12.2806 6.75 12.2806"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Cloaker({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 50 26" fill={fill} {...props}>
      <path
        d="M1 1H49V25H33L25 17L17 25H1V1Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Copy({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <rect
        x="7.99805"
        y="7.99792"
        width="14.0058"
        height="14.0058"
        rx="2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.998 18.002H5.99717C4.89214 18.002 3.99634 17.1062 3.99634 16.0012V5.99705C3.99634 4.89202 4.89214 3.99622 5.99717 3.99622H16.0013C17.1064 3.99622 18.0022 4.89202 18.0022 5.99705V7.99788"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Copy2({ width = 16, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <rect
        x="4.66602"
        y="4.66602"
        width="9.33722"
        height="9.33722"
        rx="2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66582 11.3353H3.33194C2.59525 11.3353 1.99805 10.7381 1.99805 10.0014V3.33194C1.99805 2.59525 2.59525 1.99805 3.33194 1.99805H10.0014C10.7381 1.99805 11.3353 2.59525 11.3353 3.33194V4.66582"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Triangle({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 9 12" fill={fill} {...props}>
      <path d="M1.01488 5.21065L7.38606 0.255287C8.04292 -0.255602 9 0.212491 9 1.04464V10.9554C9 11.7875 8.04292 12.2556 7.38606 11.7447L1.01488 6.78935C0.500136 6.38899 0.500134 5.61101 1.01488 5.21065Z" />
    </svg>
  )
}

function Url({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill={fill} {...props}>
      <path d="M7.82928 10.099C7.51725 9.8266 7.04346 9.85871 6.77105 10.1707C6.49863 10.4828 6.53075 10.9566 6.84278 11.229L7.82928 10.099ZM13.9951 10.664L14.4884 11.229C14.5011 11.2178 14.5135 11.2063 14.5255 11.1943L13.9951 10.664ZM15.1232 8.47533C14.8334 8.77131 14.8384 9.24616 15.1344 9.53593C15.4304 9.82571 15.9052 9.82068 16.195 9.5247L15.1232 8.47533ZM8.47532 1.805C8.17934 2.09477 8.17431 2.56962 8.46409 2.8656C8.75386 3.16158 9.22871 3.16661 9.52469 2.87683L8.47532 1.805ZM10.1707 7.90098C10.4828 8.17339 10.9565 8.14128 11.229 7.82925C11.5014 7.51722 11.4693 7.04343 11.1572 6.77101L10.1707 7.90098ZM4.00487 7.336L3.51162 6.77101C3.49887 6.78215 3.4865 6.7937 3.47453 6.80567L4.00487 7.336ZM2.87682 9.5247C3.16659 9.22872 3.16156 8.75388 2.86558 8.4641C2.56961 8.17433 2.09476 8.17936 1.80498 8.47533L2.87682 9.5247ZM2.3409 9.00002L1.81053 8.46967L1.80498 8.47533L2.3409 9.00002ZM9.52469 16.195C9.82067 15.9053 9.82569 15.4304 9.53592 15.1344C9.24614 14.8385 8.7713 14.8334 8.47532 15.1232L9.52469 16.195ZM6.84278 11.229C9.03273 13.1409 12.2984 13.1409 14.4884 11.229L13.5019 10.099C11.8771 11.5175 9.4541 11.5175 7.82928 10.099L6.84278 11.229ZM14.5255 11.1943L16.1894 9.53035L15.1288 8.46969L13.4648 10.1337L14.5255 11.1943ZM16.195 9.5247C18.2884 7.3865 18.2703 3.96157 16.1544 1.84566L15.0937 2.90632C16.6282 4.44082 16.6414 6.92466 15.1232 8.47533L16.195 9.5247ZM16.1544 1.84566C14.0385 -0.270253 10.6135 -0.288387 8.47532 1.805L9.52469 2.87683C11.0754 1.35866 13.5592 1.37181 15.0937 2.90632L16.1544 1.84566ZM11.1572 6.77101C8.96727 4.8591 5.70158 4.8591 3.51162 6.77101L4.49812 7.90098C6.12294 6.48245 8.5459 6.48245 10.1707 7.90098L11.1572 6.77101ZM3.47453 6.80567L1.81056 8.4697L2.87124 9.53034L4.53521 7.86632L3.47453 6.80567ZM1.80498 8.47533C-0.288403 10.6135 -0.270268 14.0385 1.84564 16.1544L2.9063 15.0937C1.3718 13.5592 1.35865 11.0754 2.87682 9.5247L1.80498 8.47533ZM1.84564 16.1544C3.96155 18.2703 7.38649 18.2884 9.52469 16.195L8.47532 15.1232C6.92465 16.6414 4.44081 16.6282 2.9063 15.0937L1.84564 16.1544Z" />
    </svg>
  )
}

function More({ width = 4, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 4 16" fill={fill} {...props}>
      <path
        d="M1.99724 13.5023C1.72212 13.5023 1.49703 13.7274 1.50003 14.0025C1.50003 14.2776 1.72512 14.5027 2.00024 14.5027C2.27535 14.5027 2.50045 14.2776 2.50045 14.0025C2.50045 13.7274 2.27535 13.5023 1.99724 13.5023"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.99724 7.49979C1.72212 7.49979 1.49703 7.72489 1.50003 8C1.50003 8.27511 1.72512 8.50021 2.00024 8.50021C2.27535 8.50021 2.50045 8.27511 2.50045 8C2.50045 7.72489 2.27535 7.49979 1.99724 7.49979"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.99724 1.49729C1.72212 1.49729 1.49703 1.72239 1.50003 1.9975C1.50003 2.27261 1.72512 2.49771 2.00024 2.49771C2.27535 2.49771 2.50045 2.27261 2.50045 1.9975C2.50045 1.72239 2.27535 1.49729 1.99724 1.49729"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Edit({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.52865 10.4127L10.4126 3.52868C10.6726 3.26868 11.0946 3.26868 11.3546 3.52868L12.472 4.64601C12.732 4.90601 12.732 5.32801 12.472 5.58801L5.58731 12.4713C5.46265 12.5967 5.29331 12.6667 5.11665 12.6667H3.33331V10.8833C3.33331 10.7067 3.40331 10.5373 3.52865 10.4127Z"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.16669 4.77332L11.2267 6.83332"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Edit2({ width = 16, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.52834 10.413L10.4123 3.52898C10.6723 3.26898 11.0943 3.26898 11.3543 3.52898L12.4717 4.64632C12.7317 4.90632 12.7317 5.32832 12.4717 5.58832L5.58701 12.4717C5.46234 12.597 5.29301 12.667 5.11634 12.667H3.33301V10.8837C3.33301 10.707 3.40301 10.5377 3.52834 10.413Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.16699 4.77344L11.227 6.83344"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Clock({ width = 20, height = 21, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 21" fill={fill} {...props}>
      <path
        d="M14.0665 11.1191H9.41455"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="10.0169"
        cy="10.5167"
        r="9.00375"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.41427 11.1191V5.51456"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Clock2({ width = 15, height = 15, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 15 15" fill={fill} {...props}>
      <circle
        cx="7.14551"
        cy="7.03577"
        r="5.25"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.14551
        4.11914V7.03581L8.89551
        8.78581"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Eyes({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M9.41465 6.67497C10.1953 7.40684 10.1953 8.59497 9.41465 9.32809C8.63398 10.06 7.36665 10.06 6.58465 9.32809C5.80398 8.59622 5.80398 7.40809 6.58465 6.67497C7.36665 5.94184 8.63331 5.94184 9.41465 6.67497"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2 8C2 7.58813 2.10133 7.18062 2.29733 6.805V6.805C3.30733 4.86937 5.53933 3.625 8 3.625C10.4607 3.625 12.6927 4.86937 13.7027 6.805V6.805C13.8987 7.18062 14 7.58813 14 8C14 8.41187 13.8987 8.81937 13.7027 9.195V9.195C12.6927 11.1306 10.4607 12.375 8 12.375C5.53933 12.375 3.30733 11.1306 2.29733 9.195V9.195C2.10133 8.81937 2 8.41187 2 8Z"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Eye({ width = 24, height = 24, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g id="Group">
        <g id="Group_2">
          <path
            id="Path"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3.11775 12.467C2.96075 12.176 2.96075 11.823 3.11775 11.532C5.00975 8.033 8.50475 5 11.9998 5C15.4948 5 18.9898 8.033 20.8818 11.533C21.0388 11.824 21.0388 12.177 20.8818 12.468C18.9898 15.967 15.4948 19 11.9998 19C8.50475 19 5.00975 15.967 3.11775 12.467Z"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            id="Path_2"
            d="M14.1213 9.87868C15.2929 11.0502 15.2929 12.9497 14.1213 14.1213C12.9497 15.2929 11.0502 15.2929 9.87868 14.1213C8.70711 12.9497 8.70711 11.0502 9.87868 9.87868C11.0502 8.70711 12.9497 8.70711 14.1213 9.87868"
            stroke={stroke}
            strokeWidth="1.4286"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  )
}

function MapIcon({ width = 20, height = 21, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 18" fill={fill} {...props}>
      <path d="M13 1.01001V14.48" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 2.78V17" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.632 1.103L18.316 2.664C18.725 2.8 19 3.182 19 3.613V15.618C19 16.361 18.218 16.845 17.553 16.512L13.895 14.683C13.332 14.401 12.669 14.401 12.106 14.683L7.895 16.789C7.332 17.071 6.669 17.071 6.106 16.789L1.553 14.513C1.214 14.343 1 13.997 1 13.618V2.279C1 1.596 1.669 1.114 2.316 1.33L6.367 2.68C6.778 2.817 7.221 2.817 7.632 2.68L12.367 1.102C12.778 0.965997 13.222 0.965997 13.632 1.103Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Image({ width = 20, height = 21, stroke = '#828A99', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.996582 4.99791C0.996582 2.78785 2.78819 0.996246 4.99825 0.996246H15.0024C17.2125 0.996246 19.0041 2.78785 19.0041 4.99791V15.0021C19.0041 17.2121 17.2125 19.0037 15.0024 19.0037H4.99825C2.78819 19.0037 0.996582 17.2121 0.996582 15.0021V4.99791Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 14.0017L14.5879 9.41376C15.3692 8.63267 16.6358 8.63267 17.4171 9.41376L19.0037 11.0004"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="5.49818"
        cy="5.49812"
        r="1.50063"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.34961 16.6468L5.58137 12.415C6.3627 11.6339 7.62923 11.6339 8.41055 12.415L14.8302 18.8347"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function UsersAccesses({ width = 18, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 20" fill={fill} {...props}>
      <path
        d="M9 10.25C7.56385 10.25 6.38775 9.07443 6.38775 7.63775H4.88775C4.88775 9.90307 6.73565 11.75 9 11.75V10.25ZM6.38775 7.63775C6.38775 6.19369 7.5712 5 9 5V3.5C6.7283 3.5 4.88775 5.37981 4.88775 7.63775H6.38775ZM9 5C10.4361 5 11.6122 6.17557 11.6122 7.61225H13.1122C13.1122 5.34693 11.2644 3.5 9 3.5V5ZM11.6122 7.61225C11.6122 9.05631 10.4288 10.25 9 10.25V11.75C11.2717 11.75 13.1122 9.87019 13.1122 7.61225H11.6122ZM14.25 17H3.75V18.5H14.25V17ZM3.75 17H2.25C2.25 17.8267 2.92329 18.5 3.75 18.5V17ZM3.75 17V16.25H2.25V17H3.75ZM3.75 16.25C3.75 15.0142 4.76421 14 6 14V12.5C3.93579 12.5 2.25 14.1858 2.25 16.25H3.75ZM6 14H12V12.5H6V14ZM12 14C13.2358 14 14.25 15.0142 14.25 16.25H15.75C15.75 14.1858 14.0642 12.5 12 12.5V14ZM14.25 16.25V17H15.75V16.25H14.25ZM14.25 17V18.5C15.0767 18.5 15.75 17.8267 15.75 17H14.25Z"
        fill="#363940"
      />
      <circle cx="13" cy="4" r="4" fill="white" />
      <circle cx="13.0002" cy="4.00016" r="2.66667" fill="#29CC6A" />
    </svg>
  )
}

function Delete({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.7587 14H5.23867C4.54067 14 3.96067 13.4614 3.90867 12.7647L3.31067 4.66669H12.6667L12.0887 12.7614C12.0387 13.4594 11.458 14 10.7587 14V14Z"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00002 7.33331V11.3333"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.66669 4.66665H13.3334"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3334 4.66667L10.658 2.86533C10.4627 2.34467 9.96535 2 9.40935 2H6.59069C6.03469 2 5.53735 2.34467 5.34202 2.86533L4.66669 4.66667"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.2867 7.33331L10 11.3333"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.71332 7.33331L5.99998 11.3333"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Whatsapp({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 44 44" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.4624 39.6946L6.9319 30.6792C5.4084 28.041 4.60724 25.0472 4.60815 21.9809C4.61274 12.388 12.4191 4.5835 22.0129 4.5835C26.6686 4.58533 31.0375 6.39758 34.3237 9.68566C37.6091 12.9747 39.4186 17.3453 39.4167 21.9947C39.4131 31.5876 31.6049 39.393 22.0129 39.393H22.0056C19.0933 39.3921 16.2306 38.6615 13.6887 37.2746L4.4624 39.6946Z"
        fill="white"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.46233 40.1528C4.34133 40.1528 4.22399 40.1051 4.13691 40.0171C4.02233 39.9007 3.97741 39.7311 4.02049 39.5743L6.43958 30.7413C4.93991 28.0775 4.14883 25.0525 4.15066 21.9817C4.15433 12.1348 12.1669 4.125 22.0128 4.125C26.7887 4.12683 31.2757 5.98675 34.6482 9.36192C38.0206 12.738 39.8768 17.2242 39.875 21.9945C39.8713 31.8404 31.8578 39.8512 22.0128 39.8512C19.0896 39.8503 16.1975 39.1288 13.6308 37.7639L4.57874 40.1372C4.54024 40.1482 4.50174 40.1528 4.46233 40.1528Z"
        fill="white"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M32.2446 11.7625C29.5129 9.02897 25.882 7.52289 22.0173 7.52197C14.0386 7.52197 7.54957 14.0083 7.5459 21.9815C7.54498 24.7141 8.30948 27.3742 9.75782 29.6778L10.1025 30.2251L8.6404 35.561L14.1156 34.1255L14.6446 34.439C16.8647 35.7571 19.4112 36.4538 22.0072 36.4547H22.0127C29.9859 36.4547 36.475 29.9675 36.4777 21.9934C36.4786 18.1296 34.9762 14.496 32.2446 11.7625Z"
        fill="#40C351"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.6624 14.7081C17.337 13.9839 16.9941 13.9692 16.6834 13.9564C16.4295 13.9454 16.1398 13.9463 15.8501 13.9463C15.5605 13.9463 15.0893 14.0554 14.6906 14.4908C14.2918 14.9262 13.168 15.9776 13.168 18.1171C13.168 20.2566 14.7263 22.3246 14.9436 22.6143C15.1608 22.904 17.9521 27.4351 22.3722 29.1786C26.0453 30.6269 26.7933 30.3391 27.5908 30.2666C28.3883 30.1942 30.1639 29.2152 30.526 28.1996C30.8881 27.1839 30.8881 26.314 30.7799 26.1325C30.6708 25.951 30.3811 25.8428 29.9466 25.6246C29.5121 25.4065 27.3736 24.3551 26.9748 24.2102C26.5761 24.0654 26.2864 23.993 25.9958 24.4284C25.7061 24.8629 24.8729 25.8428 24.619 26.1325C24.3651 26.4231 24.1111 26.4597 23.6766 26.2416C23.2421 26.0234 21.8415 25.5651 20.1796 24.0837C18.8871 22.9315 18.0144 21.5079 17.7605 21.0725C17.5066 20.638 17.733 20.4024 17.9511 20.1851C18.1464 19.9899 18.3856 19.6773 18.6038 19.4234C18.8211 19.1695 18.8935 18.988 19.0383 18.6983C19.1831 18.4077 19.1107 18.1538 19.0016 17.9366C18.8944 17.7184 18.0492 15.5679 17.6624 14.7081Z"
        fill="white"
      />
    </svg>
  )
}

function Mail({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 33 33" fill={fill} {...props}>
      <path
        d="M10.0024 13.0024L13.9038 15.4078C15.1912 16.2014 16.816 16.2014 18.1034 15.4078L22.0048 13.0024"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="4.00049"
        y="6.66797"
        width="24.0046"
        height="18.6703"
        rx="3"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Create({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <path
        d="M1 13L25 13M13 25L13 1"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckCircle({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 21 20" fill={fill} {...props}>
      <rect x="0.5" width="20" height="20" rx="10" />
      <path
        d="M13.9969 7.73047L9.47121 12.2562L7.41406 10.199"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckCircleFilled({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <g id="Interface, Essential/checkmark-circle-1">
        <g id="Group">
          <circle
            id="Oval"
            cx="8.00006"
            cy="7.99981"
            r="6.0025"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            id="Path"
            d="M5.62842 8.22613L7.07369 9.6714L7.06435 9.66206L10.325 6.40137"
            stroke="white"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  )
}

function LoadingCircle({ width = 20, height = 20, fill = 'none', stroke = '#D7DDE6', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M13.5 8C13.5 8.72227 13.3577 9.43747 13.0813 10.1048C12.8049 10.772 12.3998 11.3784 11.8891 11.8891C11.3784 12.3998 10.772 12.8049 10.1048 13.0813C9.43747 13.3577 8.72227 13.5 8 13.5C7.27773 13.5 6.56253 13.3577 5.89524 13.0813C5.22795 12.8049 4.62163 12.3998 4.11091 11.8891C3.60019 11.3784 3.19506 10.772 2.91866 10.1048C2.64226 9.43747 2.5 8.72227 2.5 8C2.5 7.27773 2.64226 6.56253 2.91866 5.89524C3.19506 5.22795 3.60019 4.62163 4.11091 4.11091C4.62164 3.60019 5.22795 3.19506 5.89524 2.91866C6.56253 2.64226 7.27773 2.5 8 2.5C8.72227 2.5 9.43747 2.64226 10.1048 2.91866C10.7721 3.19506 11.3784 3.60019 11.8891 4.11091C12.3998 4.62164 12.8049 5.22795 13.0813 5.89524C13.3577 6.56253 13.5 7.27773 13.5 8L13.5 8Z"
        stroke={stroke}
      />
      <path d="M5.41996 3.1427C6.05783 2.80388 6.75619 2.59402 7.47516 2.5251C8.19414 2.45618 8.91965 2.52954 9.61027 2.741C10.3009 2.95247 10.9431 3.29789 11.5002 3.75754C12.0574 4.2172 12.5185 4.78209 12.8573 5.41996" />
    </svg>
  )
}

function CloseCircle({ width = 20, height = 20, fill = 'none', stroke = '#313335', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 8.75V8.75C2.92875 8.75 1.25 7.07125 1.25 5V5C1.25 2.92875 2.92875 1.25 5 1.25V1.25C7.07125 1.25 8.75 2.92875 8.75 5V5C8.75 7.07125 7.07125 8.75 5 8.75Z"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.17913 3.8208L3.8208 6.17913"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.17913 6.17913L3.8208 3.8208"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Loupe({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 14 15" fill={fill} {...props}>
      <path
        d="M9.59141 5.67969L7.02716 8.32535L5.31716 6.56157L3.60791 8.32535"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5602 2.91793C12.7472 5.17373 12.7472 8.83113 10.5602 11.0869C8.37317 13.3427 4.82728 13.3427 2.64027 11.0869C0.453243 8.8311 0.453243 5.17371 2.64027 2.91793C4.8273 0.662123 8.37319 0.662123 10.5602 2.91793"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12.9995 13.6035L10.562 11.0894" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ArrowRedirect({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M16.95 7.05078L7.05 16.9508"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 7L16.95 7.049L17 14"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AddImage({ width = 64, height = 64, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 64 64" fill={fill} {...props}>
      <path
        d="M30.9022 33.5693L30.9028 33.5687C31.0328 33.4385 31.0326 33.2275 30.9024 33.0975C30.7722 32.9674 30.5612 32.9675 30.4311 33.0976C30.301 33.2277 30.3009 33.4387 30.431 33.5689C30.561 33.6991 30.772 33.6993 30.9022 33.5693"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 36.9333C8.79673 36.8107 9.60133 36.7463 10.4074 36.7407V36.7407C19.7144 36.7407 27.2593 44.2855 27.2593 53.5926C27.2518 54.3986 27.1875 55.203 27.0667 56"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="8"
        y="21.3334"
        width="34.6667"
        height="34.6667"
        rx="3"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M48 10.6666H58.6667"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M53.3333 16V5.33331"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M53.3332 24V40C53.3332 44.4183 49.7514 48 45.3332 48H42.6665"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 21.3334V18.6667C16 14.2484 19.5817 10.6667 24 10.6667H40"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Cart({ width = 64, height = 64, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path d="M21.822 7.431A1 1 0 0021 7H7.333L6.179 4.23A1.994 1.994 0 004.333 3H2v2h2.333l4.744 11.385A1 1 0 0010 17h8c.417 0 .79-.259.937-.648l3-8a1 1 0 00-.115-.921zM17.307 15h-6.64l-2.5-6h11.39l-2.25 6z" />
      <path d="M12 19.5 A1.5 1.5 0 0 1 10.5 21 A1.5 1.5 0 0 1 9 19.5 A1.5 1.5 0 0 1 12 19.5 z" />
      <path d="M19 19.5 A1.5 1.5 0 0 1 17.5 21 A1.5 1.5 0 0 1 16 19.5 A1.5 1.5 0 0 1 19 19.5 z" />
    </svg>
  )
}

function PlusThin({ width = 26, height = 26, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <path
        d="M1 13L25 13M13 25L13 1"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FunnelTemplatePlaceholder({ width = 210, height = 136, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 210 138" fill={fill} {...props}>
      <rect x="0.5" y="0.5" width="209" height="137" rx="3.5" fill="#F0F2F8" />
      <rect x="44.5" y="57.5" width="23" height="23" rx="1.5" fill="#E8EBF1" stroke="#D7DDE6" />
      <path d="M68 69H94" stroke="#D7DDE6" />
      <rect x="94.5" y="57.5" width="23" height="23" rx="1.5" fill="#E8EBF1" stroke="#D7DDE6" />
      <path d="M118 69H142" stroke="#D7DDE6" />
      <rect x="142.5" y="57.5" width="23" height="23" rx="1.5" fill="#E8EBF1" stroke="#D7DDE6" />
      <rect x="0.5" y="0.5" width="209" height="137" rx="3.5" stroke="#E8EBF1" />
    </svg>
  )
}

function PageTemplatePlaceholder({ width = 210, height = 136, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 210 136" fill={fill} {...props}>
      <rect width="210" height="136" rx="4" fill="#F5F7F9" />
      <path
        d="M17 23C17 21.8954 17.8954 21 19 21H192C193.105 21 194 21.8954 194 23V136H17V23Z"
        fill="#D7DDE6"
      />
      <rect opacity="0.5" x="29" y="33" width="151" height="35" fill="white" />
      <rect opacity="0.5" x="29" y="76" width="50" height="60" fill="white" />
      <rect opacity="0.5" x="87" y="76" width="93" height="60" fill="white" />
    </svg>
  )
}

function Pallette({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.6474 21.0037C10.02 21.003 9.42929 20.7081 9.0517 20.2071C8.67411 19.7061 8.55339 19.0569 8.7256 18.4537L8.98371 17.5533C9.03558 17.3741 9.06185 17.1886 9.06174 17.0021C9.06174 15.897 8.16594 15.0012 7.06091 15.0012H4.99705C3.89202 15.0012 2.99622 14.1054 2.99622 13.0004V12C2.99622 11.9139 2.99622 11.8269 2.99622 11.7409C3.06397 9.35366 4.07735 7.09116 5.81339 5.45119C7.54942 3.81121 9.86588 2.92812 12.2531 2.99622C17.0101 3.17452 20.8254 6.98983 21.0037 11.7469C21.0037 11.8329 21.0037 11.9189 21.0037 12.005C21.001 16.9757 16.9706 21.0037 12 21.0037H10.6474Z"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.0021 11.7229C16.8625 11.7234 16.7497 11.837 16.75 11.9766C16.7504 12.1163 16.8638 12.2293 17.0035 12.2291C17.1431 12.2289 17.2562 12.1156 17.2562 11.976C17.2565 11.9086 17.2298 11.8439 17.1821 11.7964C17.1343 11.7488 17.0695 11.7223 17.0021 11.7229"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.024 6.74781C11.9214 6.74822 11.8293 6.81048 11.7906 6.90546C11.7519 7.00043 11.7744 7.10936 11.8474 7.1813C11.9205 7.25324 12.0298 7.27396 12.1242 7.23378C12.2185 7.1936 12.2793 7.10046 12.2781 6.99792C12.2783 6.93053 12.2516 6.86584 12.2039 6.81829C12.1561 6.77074 12.0914 6.74428 12.024 6.74481"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.50651 8.19841C8.36699 8.19951 8.25467 8.31332 8.25541 8.45284C8.25614 8.59236 8.36965 8.70498 8.50917 8.70461C8.64869 8.70425 8.76161 8.59104 8.76161 8.45152C8.76189 8.38396 8.73503 8.31911 8.68707 8.27153C8.63911 8.22395 8.57406 8.1976 8.50651 8.19841"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5445 15.2394C15.4048 15.2399 15.292 15.3535 15.2924 15.4931C15.2928 15.6328 15.4062 15.7458 15.5458 15.7456C15.6855 15.7454 15.7986 15.6321 15.7986 15.4925C15.7991 15.425 15.7725 15.3602 15.7247 15.3125C15.6769 15.2649 15.612 15.2386 15.5445 15.2394"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5445 8.19841C15.4048 8.19896 15.292 8.31252 15.2924 8.45218C15.2928 8.59183 15.4062 8.7048 15.5458 8.70462C15.6855 8.70443 15.7986 8.59117 15.7986 8.45151C15.7991 8.38405 15.7725 8.3192 15.7247 8.27159C15.6769 8.22397 15.612 8.1976 15.5445 8.19841"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Flag({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M6 3H20L18 7.5L20 12H6"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 20H4"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 20V3"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ZoomIn({ width = 24, height = 24, fill = 'none', ...props }) {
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

function ZoomOut({ width = 24, height = 24, fill = 'none', ...props }) {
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

function Group({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M20.7925 9.52352C21.5826 10.3136 21.5826 11.5944 20.7925 12.3845C20.0025 13.1745 18.7216 13.1745 17.9316 12.3845C17.1415 11.5944 17.1415 10.3136 17.9316 9.52352C18.7216 8.73349 20.0025 8.73349 20.7925 9.52352"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.2026 5.91236C15.4191 7.12884 15.4191 9.10115 14.2026 10.3176C12.9861 11.5341 11.0138 11.5341 9.79731 10.3176C8.58083 9.10116 8.58083 7.12885 9.79731 5.91236C11.0138 4.69588 12.9861 4.69588 14.2026 5.91236"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.06846 9.52352C6.85849 10.3136 6.85849 11.5944 6.06846 12.3845C5.27843 13.1745 3.99754 13.1745 3.20751 12.3845C2.41748 11.5944 2.41748 10.3136 3.20751 9.52352C3.99754 8.73349 5.27843 8.73349 6.06846 9.52352"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23 19V17.904C23 16.523 21.881 15.404 20.5 15.404H19.699"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1 19V17.904C1 16.523 2.119 15.404 3.5 15.404H4.301"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.339 19V17.399C17.339 15.466 15.772 13.899 13.839 13.899H10.16C8.22697 13.899 6.65997 15.466 6.65997 17.399V19"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CirclesAttachment({ width = 64, height = 64, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 64 64" fill={fill} {...props}>
      <path
        d="M41.216 22.7813C40.8053 19.1653 39.2267 15.656 36.4533 12.88C29.944 6.37067 19.392 6.37067 12.8827 12.88C6.37333 19.3893 6.37333 29.9413 12.8827 36.4507C19.392 42.96 29.944 42.96 36.4533 36.4507C38.376 34.528 39.7147 32.2507 40.5013 29.832"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.784 41.2187C23.1947 44.8347 24.7733 48.344 27.5467 51.12C34.056 57.6293 44.608 57.6293 51.1173 51.12C57.6267 44.6107 57.6267 34.0587 51.1173 27.5493C44.608 21.04 34.056 21.04 27.5467 27.5493C25.624 29.472 24.2853 31.7493 23.4987 34.168"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Download({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M15.5576 11.1106L12.0001 14.6681L8.44263 11.1106"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.0002 3.99666V14.6681"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.0035 16.4457C20.0035 18.4105 18.4108 20.0032 16.446 20.0032H7.55431C5.58957 20.0032 3.99683 18.4105 3.99683 16.4457"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CircleInactive({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill={fill} {...props}>
      <circle
        cx="9.00006"
        cy="9"
        r="6.0025"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83203 8.99998H12.168"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ShowPasswordIcon({ width = 22, height = 18, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 22 18" fill={fill} {...props}>
      <path
        d="M9.73 2.073C10.1516 2.0241 10.5756 1.99973 11 2C15.664 2 19.4 4.903 21 9C20.6127 9.99659 20.0894 10.9348 19.445 11.788M5.52 3.519C3.48 4.764 1.9 6.693 1 9C2.6 13.097 6.336 16 11 16C12.9321 16.0102 14.8292 15.484 16.48 14.48M8.88 6.88C8.6014 7.1586 8.3804 7.48935 8.22963 7.85335C8.07885 8.21736 8.00125 8.6075 8.00125 9.0015C8.00125 9.3955 8.07885 9.78564 8.22963 10.1496C8.3804 10.5137 8.6014 10.8444 8.88 11.123C9.1586 11.4016 9.48934 11.6226 9.85335 11.7734C10.2174 11.9242 10.6075 12.0018 11.0015 12.0018C11.3955 12.0018 11.7856 11.9242 12.1496 11.7734C12.5137 11.6226 12.8444 11.4016 13.123 11.123"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3 1L19 17" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function HidePasswordIcon({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M15 12C15 12.7956 14.6839 13.5587 14.1213 14.1213C13.5587 14.6839 12.7956 15 12 15C11.2044 15 10.4413 14.6839 9.87868 14.1213C9.31607 13.5587 9 12.7956 9 12C9 11.2044 9.31607 10.4413 9.87868 9.87868C10.4413 9.31607 11.2044 9 12 9C12.7956 9 13.5587 9.31607 14.1213 9.87868C14.6839 10.4413 15 11.2044 15 12Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 12C3.6 7.903 7.336 5 12 5C16.664 5 20.4 7.903 22 12C20.4 16.097 16.664 19 12 19C7.336 19 3.6 16.097 2 12Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function WhatsappLines({ width = 32, height = 32, fill = 'none', stroke = '#3F11F5', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.2051 6.04623C18.5591 4.39923 16.3701 3.49123 14.0381 3.49023C9.23112 3.49023 5.32012 7.39923 5.31912 12.2042C5.31712 13.7332 5.71812 15.2362 6.48212 16.5612L5.24512 21.0772L9.86712 19.8652C11.1461 20.5612 12.5781 20.9262 14.0341 20.9262H14.0381C18.8431 20.9262 22.7541 17.0162 22.7561 12.2112C22.7571 9.88323 21.8511 7.69423 20.2051 6.04623Z"
        stroke="#313335"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.0957 13.8442L15.5017 13.4412C15.8747 13.0712 16.4647 13.0242 16.8947 13.3262C17.3107 13.6182 17.6867 13.8802 18.0367 14.1242C18.5927 14.5102 18.6597 15.3022 18.1807 15.7802L17.8217 16.1392"
        stroke="#313335"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.1465 8.4632L10.5055 8.1042C10.9835 7.6262 11.7755 7.6932 12.1615 8.2482C12.4045 8.5982 12.6665 8.9742 12.9595 9.3902C13.2615 9.8202 13.2155 10.4102 12.8445 10.7832L12.4415 11.1892"
        stroke="#313335"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.8217 16.1391C16.3407 17.6131 13.8517 16.3611 11.8867 14.3951"
        stroke="#313335"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.889 14.3983C9.92404 12.4323 8.67204 9.94426 10.146 8.46326"
        stroke="#313335"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.4414 11.1892C12.7604 11.6922 13.1694 12.1902 13.6314 12.6522L13.6334 12.6542C14.0954 13.1162 14.5934 13.5252 15.0964 13.8442"
        stroke="#313335"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DoubleArrowLeft({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      strokeWidth="1.5"
      stroke="currentColor"
      width={width}
      height={height}
      fill={fill}
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5"
      />
    </svg>
  )
}

function DoubleArrowRight({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      strokeWidth="1.5"
      stroke="currentColor"
      width={width}
      height={height}
      fill={fill}
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.25 4.5l7.5 7.5-7.5 7.5m-6-15l7.5 7.5-7.5 7.5"
      />
    </svg>
  )
}
function DoubleExternalLink({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      viewBox="0 0 20 20"
      strokeWidth="0"
      stroke="currentColor"
      width={width}
      height={height}
      fill={fill}
      {...props}
    >
      <path d="M9.02083 5C8.65264 5 8.35416 5.29848 8.35416 5.66667C8.35416 6.03485 8.65264 6.33333 9.02083 6.33333H12.7239L7.19527 11.8619C6.93491 12.1223 6.93491 12.5444 7.19527 12.8048C7.45562 13.0651 7.87772 13.0651 8.13807 12.8048L13.6667 7.27615V10.9792C13.6667 11.3473 13.9652 11.6459 14.3333 11.6459C14.7015 11.6459 15 11.3473 15 10.9792V5.66667C15 5.29848 14.7015 5 14.3333 5H9.02083Z" />
      <path d="M13.9509 20C15.7337 20 17.2116 18.6936 17.4791 16.9859C18.9389 16.5373 20 15.1783 20 13.5714V3.57143C20 1.59899 18.401 0 16.4286 0H6.42857C4.80459 0 3.43376 1.08393 3.0001 2.56777C1.29924 2.84124 0 4.31577 0 6.09374V15C0 17.7614 2.23857 20 5 20H13.9509ZM1.42857 6.09374C1.42857 5.16074 2.02486 4.367 2.85714 4.07283V13.5714C2.85714 15.5439 4.45613 17.1429 6.42857 17.1429H15.9719C15.6777 17.9751 14.8839 18.5714 13.9509 18.5714H5C3.02756 18.5714 1.42857 16.9724 1.42857 15V6.09374ZM6.42857 1.42857H16.4286C17.612 1.42857 18.5714 2.38796 18.5714 3.57143V13.5714C18.5714 14.7549 17.612 15.7143 16.4286 15.7143H6.42857C5.2451 15.7143 4.28571 14.7549 4.28571 13.5714V3.57143C4.28571 2.38796 5.2451 1.42857 6.42857 1.42857Z" />
    </svg>
  )
}
function Webhooks({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M15.4558 8.543C15.3018 7.187 14.7098 5.871 13.6698 4.83C11.2288 2.389 7.27175 2.389 4.83075 4.83C2.38975 7.271 2.38975 11.228 4.83075 13.669C7.27175 16.11 11.2288 16.11 13.6698 13.669C14.3908 12.948 14.8927 12.094 15.1877 11.187"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.54395 15.457C8.69795 16.813 9.28995 18.129 10.3299 19.17C12.7709 21.611 16.7279 21.611 19.1689 19.17C21.6099 16.729 21.6099 12.772 19.1689 10.331C16.7279 7.89 12.7709 7.89 10.3299 10.331C9.60895 11.052 9.10695 11.906 8.81195 12.813"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Partner({ width = 16, height = 16, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <mask
        id="mask0_7052_13024"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <path
          d="M9.17867 7.32116C9.82955 7.97204 9.82955 9.02731 9.17867 9.67818C8.5278 10.3291 7.47252 10.3291 6.82165 9.67818C6.17078 9.02731 6.17078 7.97204 6.82165 7.32116C7.47253 6.67029 8.5278 6.67029 9.17867 7.32116"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5.52144 3.32116C6.17232 3.97204 6.17232 5.02731 5.52144 5.67818C4.87057 6.32906 3.8153 6.32906 3.16442 5.67818C2.51355 5.02731 2.51355 3.97204 3.16442 3.32116C3.8153 2.67029 4.87057 2.67029 5.52144 3.32116"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M1.3335 9.05468C2.00016 8.52135 2.97816 8.16602 4.00016 8.16602"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.0608 13.166C10.2841 12.5653 9.16812 12.166 8.00012 12.166C6.83212 12.166 5.71612 12.5653 4.93945 13.166"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.3335 6.55588C11.3335 7.16953 11.831 7.66699 12.4446 7.66699H13.5557C14.1694 7.66699 14.6668 7.16953 14.6668 6.55588C14.6668 5.94223 14.1694 5.44477 13.5557 5.44477H12.4446C11.831 5.44477 11.3335 4.94731 11.3335 4.33366C11.3335 3.72001 11.831 3.22255 12.4446 3.22255H13.5557C14.1694 3.22255 14.6668 3.72001 14.6668 4.33366M13.0002 2.66699V8.22255"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_7052_13024)">
        <rect width="16" height="16" fill="currentColor" />
      </g>
    </svg>
  )
}

const BookLaw = ({ width = 26, height = 26, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <path
        d="M8.99826 3.99658V17.002"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.0031 17.002V21.0036"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.0033 3.99658C20.5558 3.99658 21.0037 4.44448 21.0037 4.997V16.0016C21.0037 16.5541 20.5558 17.002 20.0033 17.002H6.9979C5.89287 17.002 4.99707 17.8978 4.99707 19.0028V19.0028C4.99707 20.1079 5.89287 21.0037 6.9979 21.0037"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.99805 21.0036H13.0005"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.002 21.0036H21.0036"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13 19.5029H17.0017V23.5046L15.0008 22.5042L13 23.5046V19.5029Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.99707 19.0028V5.99742C4.99707 4.89239 5.89287 3.99658 6.9979 3.99658H20.0033"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const ArrowLeft = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path d="M14 8L10 12L14 16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const Star = ({ width = 26, height = 25, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 26 25" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.73112 21.1404C8.22404 21.4051 7.6106 21.3585 7.14933 21.0202C6.68807 20.682 6.45921 20.1109 6.55921 19.5477L7.36855 14.9088L3.96113 11.6434C3.54463 11.2463 3.39199 10.6458 3.56823 10.098C3.74446 9.55008 4.21852 9.15126 4.78847 9.07137L9.51945 8.39509L11.6553 4.13432C11.9086 3.62332 12.4296 3.30005 12.9999 3.30005C13.5702 3.30005 14.0912 3.62332 14.3445 4.13432L16.4803 8.39509L21.2113 9.07137C21.7813 9.15126 22.2553 9.55008 22.4316 10.098C22.6078 10.6458 22.4552 11.2463 22.0387 11.6434L18.6312 14.9088L19.4406 19.5487C19.5406 20.1119 19.3117 20.683 18.8505 21.0212C18.3892 21.3595 17.7757 21.4061 17.2687 21.1414L12.9999 18.9355L8.73112 21.1404Z"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Browser = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 26 25" fill={fill} {...props}>
      <path
        d="M20 11V5C20 3.895 19.105 3 18 3H5C3.895 3 3 3.895 3 5V19C3 20.105 3.895 21 5 21H10"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.147 20.707L20.707 17.147C21.098 16.756 21.098 16.123 20.707 15.733L19.121 14.147C18.73 13.756 18.097 13.756 17.707 14.147L14.147 17.707C13.959 17.895 13.854 18.149 13.854 18.414V21H16.44C16.705 21 16.959 20.895 17.147 20.707Z"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.82501 5.49C5.82201 5.49 5.82001 5.492 5.82001 5.495C5.82001 5.498 5.82201 5.5 5.82501 5.5C5.82801 5.5 5.83001 5.498 5.83001 5.495C5.83001 5.492 5.82801 5.49 5.82501 5.49"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.36801 5.49C8.36501 5.49 8.36301 5.492 8.36301 5.495C8.36301 5.498 8.36601 5.5 8.36801 5.5C8.37101 5.5 8.37301 5.498 8.37301 5.495C8.37301 5.492 8.37101 5.49 8.36801 5.49"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.907 5.49C10.904 5.49 10.902 5.492 10.902 5.495C10.902 5.498 10.904 5.5 10.907 5.5C10.91 5.5 10.912 5.498 10.912 5.495C10.912 5.492 10.91 5.49 10.907 5.49"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.04599 8H20"
        stroke="#3F11F5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Scripts = ({ width = 20, height = 20, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill={fill} {...props}>
      <path
        d="M9.63512 6.77441L8.36475 11.2207"
        stroke="#363940"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.93515 9.63317L5.66528 8.36264L6.93515 7.09277"
        stroke="#363940"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.0647 10.9037L12.3346 9.63314L11.0647 8.36328"
        stroke="#363940"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.33216 2.99512H11.6677C13.5094 2.99512 15.0024 4.48812 15.0024 6.32984V11.6654C15.0024 12.5498 14.6511 13.398 14.0257 14.0234C13.4003 14.6488 12.5521 15.0001 11.6677 15.0001H6.33216C4.49044 15.0001 2.99744 13.5071 2.99744 11.6654V6.32984C2.99744 5.44542 3.34877 4.59722 3.97415 3.97183C4.59954 3.34645 5.44774 2.99512 6.33216 2.99512Z"
        stroke="#363940"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
const Dots = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 26 25" fill={fill} {...props}>
      <path
        d="M11.997 17.5023C11.7219 17.5023 11.4968 17.7274 11.4998 18.0025C11.4998 18.2776 11.7249 18.5027 12 18.5027C12.2751 18.5027 12.5002 18.2776 12.5002 18.0025C12.5002 17.7274 12.2751 17.5023 11.997 17.5023"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.997 11.4998C11.7219 11.4998 11.4968 11.7248 11.4998 12C11.4998 12.2751 11.7249 12.5002 12 12.5002C12.2751 12.5002 12.5002 12.2751 12.5002 12C12.5002 11.7248 12.2751 11.4998 11.997 11.4998"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.997 5.49731C11.7219 5.49731 11.4968 5.72241 11.4998 5.99752C11.4998 6.27264 11.7249 6.49773 12 6.49773C12.2751 6.49773 12.5002 6.27264 12.5002 5.99752C12.5002 5.72241 12.2751 5.49731 11.997 5.49731"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Active = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 14 15" fill={fill} {...props}>
      <circle
        cx="7"
        cy="7.5"
        r="6.125"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.375 7.70309L5.99056 9.25L5.98012 9.24001L9.625 5.75"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const LoupeBox = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill={fill} {...props}>
      <path
        d="M3.66455 10.3339V4.33145C3.66455 3.59476 4.26175 2.99756 4.99844 2.99756H13.6687C14.4054 2.99756 15.0026 3.59476 15.0026 4.33145V13.6687C15.0026 14.4054 14.4054 15.0026 13.6687 15.0026H8.33316"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse
        cx="9.66675"
        cy="9.00001"
        rx="3.33472"
        ry="3.33472"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.73207 10.5807L4.03628 13.027C3.73589 13.3143 3.61674 13.7429 3.72578 14.1439C3.83481 14.545 4.15455 14.8543 4.55903 14.9499C4.9635 15.0455 5.38788 14.9122 5.66496 14.6024L7.97259 11.8759"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
const CheckFilters = ({ width = 16, height = 17, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 16 17" fill={fill} {...props}>
      <path
        d="M13.5002 4.7959L5.93765 11.7959L2.50015 8.61408"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Icognito = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M5.9375 8.99872L6.6588 4.66791C6.81987 3.70351 7.65522 2.99622 8.63262 2.99622H15.2464C16.2248 2.99622 17.0591 3.70351 17.2202 4.66791L17.9425 8.99872"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="7.22391"
        cy="18.0025"
        r="3.00125"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="16.657"
        cy="18.0025"
        r="3.00125"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.2251 18.0025C11.1725 16.859 12.7081 16.859 13.6555 18.0025"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.99609 13.0004C7.96916 10.3322 16.0305 10.3322 21.0036 13.0004"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Device = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <rect
        x="15.001"
        y="9.99915"
        width="7.00292"
        height="11.0046"
        rx="1"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.001 17.0021H3.99644C2.89141 17.0021 1.99561 16.1063 1.99561 15.0013V5.99754C1.99561 4.89251 2.89141 3.9967 3.99644 3.9967H18.0023C19.1073 3.9967 20.0031 4.89251 20.0031 5.99754V9.9992"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.99707 20.0034H11.9996"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const GroupUsers = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M13.7678 10.9822C14.7441 11.9585 14.7441 13.5415 13.7678 14.5178C12.7915 15.4941 11.2085 15.4941 10.2322 14.5178C9.25592 13.5415 9.25592 11.9585 10.2322 10.9822C11.2085 10.0059 12.7915 10.0059 13.7678 10.9822"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.2536 4.98223C20.2299 5.95854 20.2299 7.54145 19.2536 8.51776C18.2773 9.49407 16.6944 9.49407 15.7181 8.51776C14.7418 7.54145 14.7418 5.95854 15.7181 4.98223C16.6944 4.00592 18.2773 4.00592 19.2536 4.98223"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 12.25C19.533 12.25 21 12.783 22 13.583"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.28192 4.98223C9.25823 5.95854 9.25823 7.54145 8.28192 8.51776C7.30561 9.49407 5.7227 9.49407 4.74639 8.51776C3.77008 7.54145 3.77008 5.95854 4.74639 4.98223C5.7227 4.00592 7.30561 4.00592 8.28192 4.98223"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 13.583C3 12.783 4.467 12.25 6 12.25"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5912 19.75C15.4262 18.849 13.7522 18.25 12.0002 18.25C10.2482 18.25 8.57418 18.849 7.40918 19.75"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Network = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        id="Path"
        d="M12 21C7.029 21 3 16.971 3 12C3 7.029 7.029 3 12 3C16.971 3 21 7.029 21 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_2"
        d="M3.50977 9H20.3798"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_3"
        d="M3.50977 15H11.9998"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_4"
        d="M16 12C16 9.23599 15.277 6.47199 13.833 4.05999C12.986 2.64699 11.014 2.64699 10.168 4.05999C7.27799 8.88499 7.27799 15.116 10.168 19.941C10.591 20.647 11.296 21.001 12.001 21.001"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_5"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.1699 19.17L21.6749 18.168C22.1159 17.992 22.1059 17.364 21.6599 17.201L15.6939 15.032C15.2819 14.882 14.8829 15.282 15.0319 15.694L17.2009 21.66C17.3629 22.107 17.9909 22.116 18.1679 21.675L19.1699 19.17Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Share = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        id="Path"
        d="M17.0078 3.99667L20.0032 6.99499L17.002 9.99917"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_2"
        d="M20.0033 6.99792H15.0012C12.7911 6.99792 10.9995 8.78953 10.9995 10.9996V11.4998"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_3"
        d="M21.0036 12V16.0017C21.0036 18.7642 18.7641 21.0037 16.0015 21.0037H7.99818C5.2356 21.0037 2.99609 18.7642 2.99609 16.0017V7.99833C2.99609 5.23576 5.2356 2.99625 7.99818 2.99625H11.9998"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Share2 = ({ width = 18, height = 14, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 18 14" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.23473 4.45838C4.16136 4.91809 1.08221 8.3625 1.08008 12.4617V12.9719C2.85039 10.8393 5.46346 9.58576 8.23473 9.53967V12.23C8.23482 12.6203 8.45794 12.9763 8.80922 13.1465C9.16049 13.3167 9.57815 13.2713 9.88458 13.0295L16.5457 7.76976C16.7822 7.58338 16.9202 7.29889 16.9202 6.99778C16.9202 6.69666 16.7822 6.41217 16.5457 6.22579L9.88458 0.966096C9.57815 0.724286 9.16049 0.678827 8.80922 0.84905C8.45794 1.01927 8.23482 1.37525 8.23473 1.7656V4.45838Z"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Share3 = ({ width = 24, height = 24, stroke = '#7A8696', fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M16 3H21V8"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 10L21 3"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 14V19C19 20.105 18.105 21 17 21H5C3.895 21 3 20.105 3 19V7C3 5.895 3.895 5 5 5H10"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const SendShare = ({ width = 16, height = 16, stroke = '#7A8696', fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M8 8L14 2V6.66667V2H9.33333"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 2H3.33333C2.59667 2 2 2.59667 2 3.33333V12.6667C2 13.4033 2.59667 14 3.33333 14H12.6667C13.4033 14 14 13.4033 14 12.6667V10"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const PlusSidebar = ({ width = 25, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 25 24" fill={fill} {...props}>
      <path
        d="M6.5 12L18.5 12M12.5 18L12.5 6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const PlusCircle = ({ width = 25, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 25 24" fill={fill} {...props}>
      <path d="M12.5 8V16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 12H8.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.5 21V21C7.529 21 3.5 16.971 3.5 12V12C3.5 7.029 7.529 3 12.5 3V3C17.471 3 21.5 7.029 21.5 12V12C21.5 16.971 17.471 21 12.5 21Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Warning = ({ width = 32, height = 33, fill = 'none', stroke = 'currentColor', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 32 33" fill={fill} stroke={stroke} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.7053 5.66402L28.9173 23.536C30.104 25.6134 28.604 28.1987 26.212 28.1987H5.78801C3.39468 28.1987 1.89468 25.6134 3.08268 23.536L13.2947 5.66402C14.4907 3.56935 17.5093 3.56935 18.7053 5.66402Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 17.6386V12.652" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M15.9987 21.6455C15.8147 21.6455 15.6654 21.7948 15.6667 21.9788C15.6667 22.1628 15.816 22.3121 16 22.3121C16.184 22.3121 16.3334 22.1628 16.3334 21.9788C16.3334 21.7948 16.184 21.6455 15.9987 21.6455"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Arrow = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path d="M5 12H19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 7L5 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 17L5 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const Desktop = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <mask
        id="mask0_7545_116018"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M19 16.9966H5C3.89543 16.9966 3 16.1012 3 14.9966V5.99664C3 4.89207 3.89543 3.99664 5 3.99664H19C20.1046 3.99664 21 4.89207 21 5.99664V14.9966"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.00024 20.0033H18.0002"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_7545_116018)">
        <rect width="24" height="24" fill="currentColor" />
      </g>
    </svg>
  )
}

const Tablet = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <mask
        id="mask0_7545_116160"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <path
          d="M19 5V19C19 20.1046 17.9553 21 16.6667 21H7.33333C6.04467 21 5 20.1046 5 19V5C5 3.89543 6.04467 3 7.33333 3H16.6667C17.9553 3 19 3.89543 19 5"
          stroke="#3F11F5"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 18H14"
          stroke="#3F11F5"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_7545_116160)">
        <rect width="24" height="24" fill="#3F11F5" />
      </g>
    </svg>
  )
}

const Mobile = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <mask
        id="mask0_7545_116105"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <path
          d="M18 5V19C18 20.1046 17.1046 21 16 21H8C6.89543 21 6 20.1046 6 19V5C6 3.89543 6.89543 3 8 3H16C17.1046 3 18 3.89543 18 5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 4H14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_7545_116105)">
        <rect width="24" height="24" fill="currentColor" />
      </g>
    </svg>
  )
}

const Upload = ({ width = 40, height = 40, fill = 'none', ...props }) => {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill={fill} {...props}>
      <path
        d="M19.3137 20.9809L19.3141 20.9805C19.3953 20.8991 19.3952 20.7672 19.3138 20.686C19.2324 20.6047 19.1006 20.6047 19.0193 20.686C18.9379 20.7674 18.9379 20.8992 19.0192 20.9806C19.1005 21.062 19.2323 21.0621 19.3137 20.9809"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 23.0833C5.49795 23.0067 6.00083 22.9665 6.50463 22.963V22.963C12.3215 22.963 17.037 27.6785 17.037 33.4954C17.0324 33.9991 16.9922 34.5019 16.9167 35"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="5"
        y="13.3333"
        width="21.6667"
        height="21.6667"
        rx="3"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M30 6.66668H36.6667"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M33.3333 10V3.33334"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M33.3334 15V25C33.3334 27.7614 31.0948 30 28.3334 30H26.6667"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 13.3333V11.6667C10 8.90523 12.2386 6.66666 15 6.66666H25"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Send = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.644 19.9084L20.1 5.18838C20.397 4.38638 19.616 3.60638 18.815 3.90338L4.08998 9.36338C3.16898 9.70538 3.24098 11.0314 4.19398 11.2704L11.028 12.9874L12.735 19.8034C12.975 20.7574 14.302 20.8304 14.644 19.9084V19.9084Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.87 4.12988L11.03 12.9899"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Exit = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <mask
        id="mask0_1459_12498"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.9999 19.0006C11.9997 19.7279 11.6049 20.3978 10.9687 20.7501C10.3326 21.1025 9.55526 21.0819 8.93864 20.6963L4.93697 18.1953C4.35173 17.8299 3.99626 17.1885 3.99658 16.4986V5.00023C3.99668 4.27292 4.39141 3.60293 5.02755 3.25035C5.66369 2.89777 6.44105 2.91813 7.05786 3.30352L11.0595 5.80456C11.6448 6.16997 12.0002 6.81132 11.9999 7.50127V19.0006Z"
          stroke="#788CA0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.0036 9.54199L17.0884 12.4572"
          stroke="#788CA0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.0036 12.4572L17.0884 9.54199"
          stroke="#323232"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.003 5.99783V4.99742C19.0031 4.46672 18.7924 3.95771 18.4171 3.58245C18.0418 3.20719 17.5328 2.99644 17.0021 2.99658H5.99756"
          stroke="#323232"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 19.0032H17.0021C17.5328 19.0033 18.0418 18.7926 18.417 18.4173C18.7923 18.0421 19.0031 17.5331 19.0029 17.0024V16.002"
          stroke="#323232"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_1459_12498)">
        <rect width="24" height="24" fill="#3F11F5" />
      </g>
    </svg>
  )
}

const Linked = ({ width = 20, height = 20, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill={fill} {...props}>
      <path
        d="M14.5374 10.6486L16.4816 8.70441C17.9132 7.27274 17.9132 4.95107 16.4816 3.51857V3.51857C15.0499 2.08691 12.7282 2.08691 11.2957 3.51857L9.35156 5.46274"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.4082 12.5915L12.5915 7.4082"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.46323 9.35156L3.51906 11.2957C2.0874 12.7274 2.0874 15.0491 3.51906 16.4816V16.4816C4.95073 17.9132 7.2724 17.9132 8.7049 16.4816L10.6491 14.5374"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Import = ({ width = 26, height = 25, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 26 25" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.3666 6.13327C22.8828 9.64946 22.8827 15.3503 19.3666 18.8665C15.8504 22.3826 10.1495 22.3826 6.63337 18.8665C3.11719 15.3503 3.11716 9.64946 6.63331 6.13327C8.32185 4.44472 10.612 3.49609 13 3.49609C15.3879 3.49609 17.6781 4.44472 19.3666 6.13327Z"
        fill="#F0F2F8"
      />
      <path
        d="M19.3666 6.13327C22.8828 9.64946 22.8827 15.3503 19.3666 18.8665C15.8504 22.3826 10.1495 22.3826 6.63337 18.8665C3.11719 15.3503 3.11716 9.64946 6.63331 6.13327C8.32185 4.44472 10.612 3.49609 13 3.49609C15.3879 3.49609 17.6781 4.44472 19.3666 6.13327"
        stroke="#B7C2D2"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.9998 11.498L12.9999 14.498L9.99988 11.498"
        strokeWidth="1.19999"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.9996 7.5V14.5"
        strokeWidth="1.19999"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.99988 16.5H16.9998"
        strokeWidth="1.19999"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const CheckCircleFilled2 = ({ width = 18, height = 18, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 18C13.9706 18 18 13.9706 18 9C18 4.02944 13.9706 0 9 0C4.02944 0 0 4.02944 0 9C0 13.9706 4.02944 18 9 18Z"
        fill="#D7DDE6"
      />
      <path
        d="M8.06321 11.7958C7.94925 11.9087 7.76544 11.9083 7.65199 11.7948L5.45643 9.59929C5.20653 9.34939 5.21246 8.94243 5.46953 8.69991C5.71466 8.46865 6.09874 8.47254 6.33914 8.70871L7.78037 10.1246C7.82293 10.1664 7.89119 10.1662 7.93355 10.1242L11.6401 6.44767C11.8899 6.19991 12.2928 6.20009 12.5423 6.44808C12.7945 6.69868 12.7943 7.10676 12.5417 7.35704L8.06321 11.7958Z"
        fill="white"
      />
    </svg>
  )
}

const CheckCircleStroke = ({ width = 26, height = 26, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <circle cx="13.0003" cy="12.9998" r="9.00375" />
      <path
        d="M9.44287 13.3397L11.6108 15.5076L11.5968 15.4936L16.4878 10.6025"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Logo = ({ width = 122, height = 28, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 122 28" fill={fill} {...props}>
      <path
        d="M108.076 17.1193L103.629 10.1719H107.576L111.859 17.1193L107.329 23.996H103.383L108.076 17.1193Z"
        fill="#61666D"
      />
      <path
        d="M115.642 17.0481L120.089 23.9956L116.143 23.9956L111.86 17.0481L116.389 10.1715L120.336 10.1715L115.642 17.0481Z"
        fill="#61666D"
      />
      <path
        d="M99.2465 23.9609C98.7605 23.9609 98.3645 23.7809 98.0585 23.4209C97.7706 23.0429 97.6266 22.611 97.6266 22.125V21.936C97.3386 22.422 96.9786 22.836 96.5466 23.1779C96.1326 23.5199 95.6827 23.7989 95.1967 24.0149C94.7107 24.2488 94.2067 24.4198 93.6848 24.5278C93.1808 24.6358 92.6768 24.6808 92.1728 24.6628C91.4529 24.6628 90.8139 24.5368 90.2559 24.2848C89.698 24.0509 89.221 23.7359 88.825 23.3399C88.447 22.944 88.159 22.494 87.961 21.99C87.7631 21.4681 87.6641 20.9371 87.6641 20.3972C87.6641 19.8032 87.7811 19.2273 88.015 18.6693C88.267 18.0934 88.645 17.5804 89.149 17.1305C89.671 16.6805 90.3279 16.3205 91.1199 16.0505C91.9118 15.7806 92.8568 15.6546 93.9547 15.6726L97.6266 15.6996V14.7007C97.6266 13.7467 97.3656 13.0448 96.8436 12.5948C96.3396 12.1269 95.6017 11.8929 94.6297 11.8929C93.6758 11.8929 92.9468 12.0999 92.4428 12.5138C91.9568 12.9278 91.7139 13.5398 91.7139 14.3497H88.474C88.474 13.4858 88.636 12.7388 88.96 12.1089C89.302 11.4609 89.752 10.939 90.3099 10.543C90.8859 10.1291 91.5519 9.82308 92.3078 9.6251C93.0638 9.42712 93.8738 9.32812 94.7377 9.32812C95.6017 9.32812 96.4206 9.42712 97.1946 9.6251C97.9685 9.82308 98.6345 10.1381 99.1925 10.57C99.7684 11.002 100.218 11.5509 100.542 12.2169C100.884 12.8828 101.055 13.6748 101.055 14.5927V21.3151C101.055 21.6031 101.136 21.837 101.298 22.017C101.46 22.197 101.685 22.287 101.973 22.287H102.135V23.9609H99.2465ZM93.1178 21.828C93.5498 21.828 94.0267 21.7561 94.5487 21.6121C95.0707 21.4681 95.5567 21.2611 96.0066 20.9911C96.4746 20.7031 96.8616 20.3612 97.1676 19.9652C97.4736 19.5512 97.6266 19.0923 97.6266 18.5883V18.0754L94.0627 18.0214C93.5408 18.0214 93.0908 18.0844 92.7128 18.2104C92.3348 18.3183 92.0198 18.4713 91.7679 18.6693C91.5159 18.8673 91.3269 19.0923 91.2009 19.3443C91.0929 19.5962 91.0389 19.8482 91.0389 20.1002C91.0389 20.5502 91.2099 20.9551 91.5519 21.3151C91.9118 21.6571 92.4338 21.828 93.1178 21.828Z"
        fill="#61666D"
      />
      <path
        d="M64.5773 12.2964C65.2252 11.1805 65.9272 10.3796 66.6832 9.89363C67.4571 9.38967 68.3571 9.1377 69.383 9.1377C70.625 9.1377 71.6599 9.40767 72.4879 9.94763C73.3338 10.4696 73.9818 11.1985 74.4318 12.1344C74.9358 11.2885 75.5927 10.5956 76.4027 10.0556C77.2126 9.51566 78.0856 9.23669 79.0215 9.21869C81.2714 9.18269 82.9004 9.78564 83.9083 11.0275C84.9342 12.2514 85.4472 14.0693 85.4472 16.4811V23.9594H82.0184V16.4811C82.0184 15.8331 81.9644 15.2482 81.8564 14.7262C81.7484 14.1863 81.5594 13.7273 81.2894 13.3493C81.0194 12.9534 80.6685 12.6474 80.2365 12.4314C79.8045 12.2154 79.2645 12.1074 78.6166 12.1074C77.9146 12.1074 77.3476 12.2154 76.9156 12.4314C76.4837 12.6474 76.1417 12.9534 75.8897 13.3493C75.6377 13.7273 75.4667 14.1773 75.3767 14.6992C75.2867 15.2032 75.2417 15.7521 75.2417 16.3461V23.9594H71.8129V16.3191C71.8129 15.6531 71.7499 15.0502 71.6239 14.5102C71.5159 13.9703 71.3269 13.5113 71.0569 13.1334C70.787 12.7374 70.418 12.4314 69.95 12.2154C69.482 11.9994 68.8971 11.8915 68.1951 11.8915C67.6551 11.8915 67.1601 12.0174 66.7102 12.2694C66.2602 12.5214 65.8732 12.8544 65.5492 13.2683C65.2432 13.6823 65.0002 14.1593 64.8203 14.6992C64.6583 15.2392 64.5773 15.7971 64.5773 16.3731V23.9594L61.1484 23.9324V9.92063H64.5773V12.2964Z"
        fill="#61666D"
      />
      <path
        d="M45.6719 4.71094H49.1007V15.753L55.0674 9.97548L59.2522 9.94849L53.5825 15.483L59.1172 23.9333H54.9594L51.0176 17.9938L49.1007 19.8296V23.9333H45.6719V4.71094Z"
        fill="#1D0092"
      />
      <path
        d="M43.1273 19.8021C42.8933 20.3421 42.5963 20.882 42.2363 21.422C41.8944 21.9619 41.4534 22.4479 40.9134 22.8798C40.3914 23.3118 39.7615 23.6628 39.0235 23.9327C38.2855 24.2027 37.4306 24.3377 36.4586 24.3377C35.0547 24.3377 33.8938 24.0947 32.9758 23.6088C32.0579 23.1048 31.3199 22.4839 30.7619 21.7459C30.204 20.99 29.808 20.1711 29.574 19.2891C29.358 18.4072 29.25 17.5883 29.25 16.8324C29.25 16.0764 29.358 15.2575 29.574 14.3756C29.808 13.4936 30.204 12.6837 30.7619 11.9458C31.3199 11.2078 32.0579 10.5959 32.9758 10.1099C33.8938 9.60598 35.0547 9.354 36.4586 9.354C37.4846 9.354 38.3665 9.48899 39.1045 9.75897C39.8605 10.0289 40.4994 10.3799 41.0214 10.8119C41.5434 11.2438 41.9754 11.7478 42.3173 12.3237C42.6593 12.8817 42.9383 13.4576 43.1543 14.0516L39.9145 14.8075C39.7705 14.3936 39.6085 14.0246 39.4285 13.7006C39.2485 13.3587 39.0235 13.0707 38.7535 12.8367C38.4835 12.5847 38.1596 12.3957 37.7816 12.2698C37.4216 12.1258 36.9806 12.0538 36.4586 12.0538C35.8287 12.0538 35.2707 12.1798 34.7847 12.4317C34.3167 12.6657 33.9208 12.9987 33.5968 13.4307C33.2728 13.8626 33.0298 14.3666 32.8678 14.9425C32.7058 15.5185 32.6248 16.1484 32.6248 16.8324C32.6248 17.5163 32.6968 18.1552 32.8408 18.7492C33.0028 19.3251 33.2458 19.8291 33.5698 20.2611C33.8938 20.675 34.2897 21.008 34.7577 21.26C35.2437 21.494 35.8107 21.6109 36.4586 21.6109C36.9446 21.6109 37.3676 21.539 37.7276 21.395C38.1056 21.251 38.4295 21.062 38.6995 20.828C38.9875 20.576 39.2305 20.2881 39.4285 19.9641C39.6265 19.6401 39.7975 19.3071 39.9415 18.9652L43.1273 19.8021Z"
        fill="#1D0092"
      />
      <path
        d="M23.375 6.46571C23.375 6.33972 23.402 6.18673 23.456 6.00674C23.51 5.80876 23.609 5.62878 23.753 5.46679C23.897 5.28681 24.095 5.13382 24.347 5.00783C24.5989 4.88184 24.9229 4.81885 25.3189 4.81885C25.6969 4.81885 26.0119 4.88184 26.2639 5.00783C26.5158 5.11582 26.7138 5.25981 26.8578 5.43979C27.0198 5.60178 27.1278 5.78176 27.1818 5.97975C27.2358 6.15973 27.2628 6.32172 27.2628 6.46571C27.2628 6.60969 27.2358 6.78068 27.1818 6.97866C27.1278 7.15864 27.0198 7.33863 26.8578 7.51861C26.7138 7.6806 26.5158 7.82459 26.2639 7.95058C26.0119 8.05857 25.6969 8.11256 25.3189 8.11256C24.9229 8.11256 24.5989 8.04957 24.347 7.92358C24.095 7.79759 23.897 7.6536 23.753 7.49162C23.609 7.31163 23.51 7.13165 23.456 6.95166C23.402 6.75368 23.375 6.59169 23.375 6.46571ZM23.618 9.75942H27.0468V23.9062H23.618V9.75942Z"
        fill="#1D0092"
      />
      <path d="M17.7578 3.3335H21.1866V23.9327H17.7578V3.3335Z" fill="#1D0092" />
      <path
        d="M15.5336 19.8026C15.2996 20.3425 15.0026 20.8825 14.6426 21.4225C14.3006 21.9624 13.8596 22.4484 13.3197 22.8803C12.7977 23.3123 12.1677 23.6633 11.4298 23.9332C10.6918 24.2032 9.83684 24.3382 8.86489 24.3382C7.46096 24.3382 6.30002 24.0952 5.38206 23.6093C4.46411 23.1053 3.72615 22.4844 3.16817 21.7464C2.6102 20.9905 2.21422 20.1716 1.98023 19.2896C1.76424 18.4077 1.65625 17.5888 1.65625 16.8328C1.65625 16.0769 1.76424 15.258 1.98023 14.3761C2.21422 13.4941 2.6102 12.6842 3.16817 11.9463C3.72615 11.2083 4.46411 10.5964 5.38206 10.1104C6.30002 9.60647 7.46096 9.35449 8.86489 9.35449C9.89084 9.35449 10.7728 9.48948 11.5108 9.75946C12.2667 10.0294 12.9057 10.3804 13.4277 10.8124C13.9496 11.2443 14.3816 11.7483 14.7236 12.3242C15.0656 12.8822 15.3446 13.4581 15.5606 14.0521L12.3207 14.808C12.1767 14.3941 12.0147 14.0251 11.8347 13.7011C11.6547 13.3591 11.4298 13.0712 11.1598 12.8372C10.8898 12.5852 10.5658 12.3962 10.1878 12.2702C9.82784 12.1263 9.38686 12.0543 8.86489 12.0543C8.23492 12.0543 7.67695 12.1802 7.19097 12.4322C6.723 12.6662 6.32702 12.9992 6.00303 13.4311C5.67905 13.8631 5.43606 14.3671 5.27407 14.943C5.11208 15.519 5.03108 16.1489 5.03108 16.8328C5.03108 17.5168 5.10308 18.1557 5.24707 18.7497C5.40906 19.3256 5.65205 19.8296 5.97603 20.2616C6.30002 20.6755 6.696 21.0085 7.16397 21.2605C7.64995 21.4944 8.21692 21.6114 8.86489 21.6114C9.35086 21.6114 9.77384 21.5394 10.1338 21.3955C10.5118 21.2515 10.8358 21.0625 11.1058 20.8285C11.3938 20.5765 11.6368 20.2885 11.8347 19.9646C12.0327 19.6406 12.2037 19.3076 12.3477 18.9657L15.5336 19.8026Z"
        fill="#1D0092"
      />
    </svg>
  )
}

const LogoGray = ({ width = 122, height = 28, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 122 28" fill={fill} {...props}>
      <path
        d="M108.336 17.1358L103.865 10.1509H107.833L112.138 17.1358L107.585 24.0495H103.617L108.336 17.1358Z"
        fill="#7A8696"
      />
      <path
        d="M115.945 17.0649L120.416 24.0498L116.448 24.0498L112.143 17.0649L116.696 10.1512L120.664 10.1512L115.945 17.0649Z"
        fill="#7A8696"
      />
      <path
        d="M99.4491 24.0143C98.9605 24.0143 98.5624 23.8334 98.2548 23.4715C97.9653 23.0915 97.8205 22.6572 97.8205 22.1686V21.9786C97.531 22.4672 97.1691 22.8834 96.7348 23.2272C96.3186 23.571 95.8662 23.8515 95.3776 24.0686C94.889 24.3039 94.3824 24.4758 93.8576 24.5844C93.3509 24.6929 92.8443 24.7382 92.3376 24.7201C91.6138 24.7201 90.9714 24.5934 90.4104 24.3401C89.8495 24.1048 89.3699 23.7882 88.9718 23.3901C88.5918 22.992 88.3023 22.5396 88.1033 22.0329C87.9042 21.5081 87.8047 20.9743 87.8047 20.4314C87.8047 19.8343 87.9223 19.2552 88.1575 18.6943C88.4109 18.1152 88.7909 17.5995 89.2976 17.1471C89.8223 16.6947 90.4828 16.3328 91.279 16.0614C92.0752 15.79 93.0252 15.6633 94.129 15.6814L97.8205 15.7085V14.7042C97.8205 13.7452 97.5581 13.0394 97.0334 12.5871C96.5267 12.1166 95.7848 11.8813 94.8076 11.8813C93.8486 11.8813 93.1157 12.0894 92.609 12.5056C92.1204 12.9218 91.8762 13.5371 91.8762 14.3514H88.619C88.619 13.4828 88.7818 12.7318 89.1076 12.0985C89.4514 11.447 89.9038 10.9223 90.4647 10.5242C91.0438 10.108 91.7133 9.80036 92.4733 9.60131C93.2333 9.40226 94.0476 9.30273 94.9162 9.30273C95.7848 9.30273 96.6081 9.40226 97.3862 9.60131C98.1643 9.80036 98.8338 10.117 99.3948 10.5513C99.9739 10.9856 100.426 11.5375 100.752 12.2071C101.096 12.8766 101.268 13.6728 101.268 14.5957V21.3543C101.268 21.6438 101.349 21.8791 101.512 22.06C101.675 22.241 101.901 22.3315 102.191 22.3315H102.353V24.0143H99.4491ZM93.2876 21.87C93.7219 21.87 94.2014 21.7977 94.7262 21.6529C95.251 21.5081 95.7395 21.3 96.1919 21.0286C96.6624 20.7391 97.0514 20.3953 97.3591 19.9972C97.6667 19.581 97.8205 19.1195 97.8205 18.6129V18.0971L94.2376 18.0428C93.7128 18.0428 93.2605 18.1062 92.8804 18.2328C92.5004 18.3414 92.1838 18.4952 91.9304 18.6943C91.6771 18.8933 91.4871 19.1195 91.3604 19.3729C91.2519 19.6262 91.1976 19.8795 91.1976 20.1329C91.1976 20.5853 91.3695 20.9924 91.7133 21.3543C92.0752 21.6981 92.6 21.87 93.2876 21.87Z"
        fill="#7A8696"
      />
      <path
        d="M64.5956 12.2881C65.2471 11.1661 65.9528 10.3609 66.7128 9.87231C67.4909 9.36564 68.3957 9.1123 69.4271 9.1123C70.6757 9.1123 71.7162 9.38374 72.5486 9.9266C73.399 10.4514 74.0505 11.1842 74.5029 12.1252C75.0095 11.2747 75.67 10.578 76.4843 10.0352C77.2986 9.49231 78.1762 9.21183 79.1172 9.19373C81.3791 9.15754 83.0168 9.76374 84.0301 11.0123C85.0615 12.2428 85.5773 14.0705 85.5773 16.4953V24.0139H82.1301V16.4953C82.1301 15.8438 82.0758 15.2557 81.9672 14.7309C81.8586 14.1881 81.6686 13.7266 81.3972 13.3466C81.1258 12.9485 80.7729 12.6409 80.3386 12.4238C79.9043 12.2066 79.3615 12.0981 78.71 12.0981C78.0043 12.0981 77.4343 12.2066 77 12.4238C76.5657 12.6409 76.2219 12.9485 75.9686 13.3466C75.7153 13.7266 75.5433 14.179 75.4529 14.7038C75.3624 15.2105 75.3172 15.7624 75.3172 16.3595V24.0139H71.87V16.3324C71.87 15.6629 71.8066 15.0567 71.68 14.5138C71.5714 13.9709 71.3814 13.5095 71.11 13.1295C70.8385 12.7314 70.4676 12.4238 69.9971 12.2066C69.5266 11.9895 68.9385 11.8809 68.2328 11.8809C67.6899 11.8809 67.1923 12.0076 66.7399 12.2609C66.2875 12.5143 65.8985 12.849 65.5728 13.2652C65.2651 13.6814 65.0209 14.1609 64.8399 14.7038C64.677 15.2467 64.5956 15.8076 64.5956 16.3867V24.0139L61.1484 23.9868V9.89946H64.5956V12.2881Z"
        fill="#7A8696"
      />
      <path
        d="M45.5938 4.66064H49.0409V15.7622L55.0396 9.95357L59.2467 9.92642L53.5467 15.4908L59.111 23.9866H54.931L50.9681 18.0151L49.0409 19.8608V23.9866H45.5938V4.66064Z"
        fill="#7A8696"
      />
      <path
        d="M43.0375 19.834C42.8023 20.3769 42.5037 20.9197 42.1418 21.4626C41.798 22.0055 41.3546 22.494 40.8118 22.9283C40.287 23.3626 39.6537 23.7155 38.9117 23.9869C38.1698 24.2583 37.3103 24.3941 36.3332 24.3941C34.9217 24.3941 33.7546 24.1498 32.8317 23.6612C31.9088 23.1545 31.1669 22.5302 30.606 21.7883C30.045 21.0283 29.6469 20.205 29.4117 19.3183C29.1945 18.4316 29.0859 17.6083 29.0859 16.8483C29.0859 16.0882 29.1945 15.2649 29.4117 14.3782C29.6469 13.4915 30.045 12.6773 30.606 11.9353C31.1669 11.1934 31.9088 10.5782 32.8317 10.0896C33.7546 9.58293 34.9217 9.32959 36.3332 9.32959C37.3646 9.32959 38.2513 9.46531 38.9932 9.73674C39.7532 10.0082 40.3956 10.361 40.9203 10.7953C41.4451 11.2296 41.8794 11.7363 42.2232 12.3153C42.567 12.8763 42.8475 13.4554 43.0647 14.0525L39.8075 14.8125C39.6627 14.3963 39.4999 14.0254 39.3189 13.6996C39.1379 13.3558 38.9118 13.0663 38.6403 12.8311C38.3689 12.5777 38.0432 12.3877 37.6632 12.2611C37.3013 12.1163 36.8579 12.0439 36.3332 12.0439C35.6998 12.0439 35.1389 12.1706 34.6503 12.4239C34.1798 12.6592 33.7817 12.9939 33.456 13.4282C33.1303 13.8625 32.886 14.3692 32.7231 14.9482C32.5603 15.5273 32.4788 16.1606 32.4788 16.8483C32.4788 17.5359 32.5512 18.1783 32.696 18.7754C32.8588 19.3545 33.1031 19.8611 33.4288 20.2954C33.7546 20.7116 34.1527 21.0464 34.6231 21.2997C35.1117 21.535 35.6817 21.6526 36.3332 21.6526C36.8217 21.6526 37.247 21.5802 37.6089 21.4355C37.9889 21.2907 38.3146 21.1007 38.586 20.8654C38.8756 20.6121 39.1198 20.3226 39.3189 19.9969C39.5179 19.6711 39.6899 19.3364 39.8346 18.9926L43.0375 19.834Z"
        fill="#7A8696"
      />
      <path
        d="M23.1797 6.42575C23.1797 6.29909 23.2068 6.14527 23.2611 5.96432C23.3154 5.76527 23.4149 5.58432 23.5597 5.42146C23.7045 5.2405 23.9035 5.08669 24.1568 4.96002C24.4102 4.83335 24.7359 4.77002 25.134 4.77002C25.514 4.77002 25.8307 4.83335 26.084 4.96002C26.3373 5.06859 26.5364 5.21336 26.6812 5.39431C26.844 5.55717 26.9526 5.73813 27.0069 5.93718C27.0612 6.11813 27.0883 6.28099 27.0883 6.42575C27.0883 6.57052 27.0612 6.74242 27.0069 6.94147C26.9526 7.12243 26.844 7.30338 26.6812 7.48434C26.5364 7.6472 26.3373 7.79196 26.084 7.91863C25.8307 8.0272 25.514 8.08149 25.134 8.08149C24.7359 8.08149 24.4102 8.01815 24.1568 7.89149C23.9035 7.76482 23.7045 7.62005 23.5597 7.4572C23.4149 7.27624 23.3154 7.09529 23.2611 6.91433C23.2068 6.71528 23.1797 6.55242 23.1797 6.42575ZM23.424 9.73722H26.8712V23.9603H23.424V9.73722Z"
        fill="#7A8696"
      />
      <path d="M17.5312 3.27637H20.9784V23.9866H17.5312V3.27637Z" fill="#7A8696" />
      <path
        d="M15.2953 19.8335C15.0601 20.3764 14.7615 20.9192 14.3996 21.4621C14.0558 22.005 13.6124 22.4936 13.0696 22.9278C12.5448 23.3621 11.9115 23.715 11.1696 23.9864C10.4277 24.2579 9.56812 24.3936 8.59097 24.3936C7.17952 24.3936 6.01237 24.1493 5.0895 23.6607C4.16664 23.154 3.42472 22.5297 2.86377 21.7878C2.30281 21.0278 1.90471 20.2045 1.66947 19.3178C1.45232 18.4311 1.34375 17.6078 1.34375 16.8478C1.34375 16.0878 1.45232 15.2644 1.66947 14.3777C1.90471 13.4911 2.30281 12.6768 2.86377 11.9348C3.42472 11.1929 4.16664 10.5777 5.0895 10.0891C6.01237 9.58244 7.17952 9.3291 8.59097 9.3291C9.62241 9.3291 10.5091 9.46482 11.251 9.73625C12.011 10.0077 12.6534 10.3605 13.1782 10.7948C13.7029 11.2291 14.1372 11.7358 14.481 12.3149C14.8248 12.8758 15.1053 13.4549 15.3225 14.052L12.0653 14.812C11.9205 14.3958 11.7577 14.0249 11.5767 13.6992C11.3958 13.3553 11.1696 13.0658 10.8981 12.8306C10.6267 12.5772 10.301 12.3872 9.92098 12.2606C9.55907 12.1158 9.11573 12.0434 8.59097 12.0434C7.95763 12.0434 7.39667 12.1701 6.90809 12.4234C6.43761 12.6587 6.03951 12.9934 5.7138 13.4277C5.38808 13.862 5.14379 14.3687 4.98093 14.9477C4.81807 15.5268 4.73664 16.1601 4.73664 16.8478C4.73664 17.5354 4.80902 18.1778 4.95379 18.7749C5.11665 19.354 5.36093 19.8607 5.68665 20.295C6.01237 20.7111 6.41047 21.0459 6.88095 21.2992C7.36953 21.5345 7.93953 21.6521 8.59097 21.6521C9.07954 21.6521 9.50479 21.5797 9.86669 21.435C10.2467 21.2902 10.5724 21.1002 10.8438 20.865C11.1334 20.6116 11.3777 20.3221 11.5767 19.9964C11.7758 19.6707 11.9477 19.3359 12.0924 18.9921L15.2953 19.8335Z"
        fill="#7A8696"
      />
    </svg>
  )
}

const HelpCircle = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <mask
        id="mask0_2839_1856"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <circle
          cx="12"
          cy="12.0003"
          r="9.00375"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.68469 9.68482C9.92172 8.66326 10.8522 7.95496 11.8999 7.99844C13.0726 7.93349 14.0779 8.82709 14.1509 9.99928C14.1509 11.5038 12 12.0001 12 13.0005"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.125 15.7517C12.125 15.8207 12.069 15.8767 12 15.8767C11.9309 15.8767 11.8749 15.8207 11.8749 15.7517C11.8749 15.6826 11.9309 15.6266 12 15.6266"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.9999 15.6266C12.069 15.6266 12.125 15.6826 12.125 15.7517"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_2839_1856)">
        <rect width="24" height="24" fill="#313335" />
      </g>
    </svg>
  )
}

const ExclamationCircle2 = ({ width = 102, height = 102, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 102 102" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M51 89.25V89.25C29.8732 89.25 12.75 72.1268 12.75 51V51C12.75 29.8732 29.8732 12.75 51 12.75V12.75C72.1268 12.75 89.25 29.8732 89.25 51V51C89.25 72.1268 72.1268 89.25 51 89.25Z"
        strokeWidth="7.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M50.9955 34.002C50.409 34.002 49.933 34.478 49.9373 35.0645C49.9373 35.651 50.4133 36.127 50.9998 36.127C51.5863 36.127 52.0623 35.651 52.0623 35.0645C52.0623 34.478 51.5863 34.002 50.9955 34.002"
        strokeWidth="7.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M50.9998 51V72.25" strokeWidth="7.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
const GlobeDomains = ({ width = 65, height = 64, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 80 80" fill={fill} {...props}>
      <path
        d="M32.5 56C19.244 56 8.5 45.256 8.5 32C8.5 18.744 19.244 8 32.5 8C45.756 8 56.5 18.744 56.5 32"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.85999 23.9993H54.8467"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.85999 39.9993H32.5"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M43.1667 31.9993C43.1667 24.6287 41.2387 17.258 37.388 10.826C35.1293 7.058 29.8707 7.058 27.6147 10.826C19.908 23.6927 19.908 40.3087 27.6147 53.1753C28.7427 55.058 30.6227 56.002 32.5027 56.002"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M51.62 51.1186L58.3 48.4466C59.476 47.9773 59.4493 46.3026 58.26 45.8679L42.3507 40.0839C41.252 39.6839 40.188 40.7506 40.5853 41.8493L46.3693 57.7586C46.8013 58.9506 48.476 58.9746 48.948 57.7986L51.62 51.1186Z"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
const Article = ({ width = 80, height = 80, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <mask
        id="mask0_2321_38734"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M18 21H6C4.895 21 4 20.105 4 19V5C4 3.895 4.895 3 6 3H18C19.105 3 20 3.895 20 5V19C20 20.105 19.105 21 18 21Z"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M16 3V21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M12 3V9L10 8L8 9V3"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_2321_38734)">
        <rect width="24" height="24" fill="#B7C2D2" />
        <rect width="24" height="24" fill="#B7C2D2" />
      </g>
    </svg>
  )
}

const CartDomains = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.40902 14.246L5.87402 7H18.5C19.151 7 19.628 7.611 19.47 8.243L18.122 13.635C17.917 14.454 17.221 15.056 16.381 15.14L9.56502 15.822C8.54902 15.923 7.62002 15.244 7.40902 14.246Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.874 7L5.224 4H3.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.109 19.2668C16.907 19.2668 16.743 19.4308 16.745 19.6328C16.745 19.8348 16.909 19.9988 17.111 19.9988C17.313 19.9988 17.477 19.8348 17.477 19.6328C17.476 19.4308 17.312 19.2668 17.109 19.2668"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.697 19.2663C8.495 19.2663 8.331 19.4303 8.333 19.6323C8.331 19.8353 8.496 19.9993 8.698 19.9993C8.9 19.9993 9.064 19.8353 9.064 19.6333C9.064 19.4303 8.9 19.2663 8.697 19.2663"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Dashboard = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <rect
        x="21"
        y="21"
        width="8"
        height="8"
        rx="2.5"
        transform="rotate(180 21 21)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="11"
        y="21"
        width="8"
        height="8"
        rx="2.5"
        transform="rotate(180 11 21)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="3"
        y="3"
        width="8"
        height="8"
        rx="2.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="13"
        y="3"
        width="8"
        height="8"
        rx="2.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const ArrowDirect = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path d="M10 16L14 12L10 8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const Project = ({ width = 32, height = 32, fill = 'none', stroke = 'currentColor', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 16 18" fill={fill} {...props}>
      <mask id="path-1-inside-1_11291_100734" fill={fill}>
        <path
          d="M15.9047 12.5156C15.9672 12.6229 15.9845 12.7507 15.9529 12.8708C15.9212 12.9909 15.8432 13.0936 15.7359 13.1562L8.23594 17.5312C8.16468 17.5723 8.08385 17.594 8.00156 17.594C7.91928 17.594 7.83845 17.5723 7.76719 17.5312L0.267188 13.1562C0.168699 13.0898 0.0990947 12.9885 0.0724419 12.8727C0.0457891 12.757 0.0640761 12.6354 0.123607 12.5326C0.183137 12.4298 0.279471 12.3535 0.393138 12.319C0.506804 12.2845 0.629326 12.2945 0.735938 12.3468L8.00156 16.5836L15.2672 12.3468C15.3743 12.2853 15.5013 12.2685 15.6206 12.3001C15.74 12.3317 15.8421 12.4092 15.9047 12.5156ZM15.2656 8.59527L8 12.832L0.734375 8.59527C0.627763 8.54289 0.505242 8.53294 0.391575 8.56743C0.277909 8.60192 0.181575 8.67828 0.122044 8.78106C0.0625135 8.88385 0.0442267 9.00541 0.0708795 9.12117C0.0975323 9.23692 0.167137 9.33824 0.265625 9.40464L7.76562 13.7796C7.83688 13.8208 7.91772 13.8424 8 13.8424C8.08228 13.8424 8.16312 13.8208 8.23438 13.7796L15.7344 9.40464C15.8329 9.33824 15.9025 9.23692 15.9291 9.12117C15.9558 9.00541 15.9375 8.88385 15.878 8.78106C15.8184 8.67828 15.7221 8.60192 15.6084 8.56743C15.4948 8.53294 15.3722 8.54289 15.2656 8.59527ZM0.03125 5.24996C0.0314711 5.16789 0.0532351 5.08732 0.0943655 5.0163C0.135496 4.94528 0.194551 4.88631 0.265625 4.84527L7.76562 0.470271C7.83688 0.42913 7.91772 0.407471 8 0.407471C8.08228 0.407471 8.16312 0.42913 8.23438 0.470271L15.7344 4.84527C15.805 4.88658 15.8637 4.94567 15.9044 5.01667C15.9451 5.08767 15.9666 5.1681 15.9666 5.24996C15.9666 5.33182 15.9451 5.41225 15.9044 5.48324C15.8637 5.55424 15.805 5.61334 15.7344 5.65465L8.23438 10.0296C8.16312 10.0708 8.08228 10.0924 8 10.0924C7.91772 10.0924 7.83688 10.0708 7.76562 10.0296L0.265625 5.65465C0.194551 5.61361 0.135496 5.55464 0.0943655 5.48362C0.0532351 5.4126 0.0314711 5.33203 0.03125 5.24996ZM1.43047 5.24996L8 9.08199L14.5695 5.24996L8 1.42183L1.43047 5.24996Z"
          stroke={stroke}
          strokeWidth="0.7"
        />
      </mask>
      <path
        d="M15.9047 12.5156C15.9672 12.6229 15.9845 12.7507 15.9529 12.8708C15.9212 12.9909 15.8432 13.0936 15.7359 13.1562L8.23594 17.5312C8.16468 17.5723 8.08385 17.594 8.00156 17.594C7.91928 17.594 7.83845 17.5723 7.76719 17.5312L0.267188 13.1562C0.168699 13.0898 0.0990947 12.9885 0.0724419 12.8727C0.0457891 12.757 0.0640761 12.6354 0.123607 12.5326C0.183137 12.4298 0.279471 12.3535 0.393138 12.319C0.506804 12.2845 0.629326 12.2945 0.735938 12.3468L8.00156 16.5836L15.2672 12.3468C15.3743 12.2853 15.5013 12.2685 15.6206 12.3001C15.74 12.3317 15.8421 12.4092 15.9047 12.5156ZM15.2656 8.59527L8 12.832L0.734375 8.59527C0.627763 8.54289 0.505242 8.53294 0.391575 8.56743C0.277909 8.60192 0.181575 8.67828 0.122044 8.78106C0.0625135 8.88385 0.0442267 9.00541 0.0708795 9.12117C0.0975323 9.23692 0.167137 9.33824 0.265625 9.40464L7.76562 13.7796C7.83688 13.8208 7.91772 13.8424 8 13.8424C8.08228 13.8424 8.16312 13.8208 8.23438 13.7796L15.7344 9.40464C15.8329 9.33824 15.9025 9.23692 15.9291 9.12117C15.9558 9.00541 15.9375 8.88385 15.878 8.78106C15.8184 8.67828 15.7221 8.60192 15.6084 8.56743C15.4948 8.53294 15.3722 8.54289 15.2656 8.59527ZM0.03125 5.24996C0.0314711 5.16789 0.0532351 5.08732 0.0943655 5.0163C0.135496 4.94528 0.194551 4.88631 0.265625 4.84527L7.76562 0.470271C7.83688 0.42913 7.91772 0.407471 8 0.407471C8.08228 0.407471 8.16312 0.42913 8.23438 0.470271L15.7344 4.84527C15.805 4.88658 15.8637 4.94567 15.9044 5.01667C15.9451 5.08767 15.9666 5.1681 15.9666 5.24996C15.9666 5.33182 15.9451 5.41225 15.9044 5.48324C15.8637 5.55424 15.805 5.61334 15.7344 5.65465L8.23438 10.0296C8.16312 10.0708 8.08228 10.0924 8 10.0924C7.91772 10.0924 7.83688 10.0708 7.76562 10.0296L0.265625 5.65465C0.194551 5.61361 0.135496 5.55464 0.0943655 5.48362C0.0532351 5.4126 0.0314711 5.33203 0.03125 5.24996ZM1.43047 5.24996L8 9.08199L14.5695 5.24996L8 1.42183L1.43047 5.24996Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="0.7"
        mask="url(#path-1-inside-1_11291_100734)"
      />
    </svg>
  )
}

const CalenderV2 = ({ width = 16, height = 16, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M4.99949 1.99731V3.99815"
        stroke="#989EA4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.0014 1.99731V3.99815"
        stroke="#989EA4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.99805 6.3325H14.003"
        stroke="#989EA4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="1.99805"
        y="2.9978"
        width="12.005"
        height="11.0046"
        rx="3"
        stroke="#989EA4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const Calender = ({ width = 16, height = 16, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.6667 2.66406H3.33333C2.59667 2.66406 2 3.26073 2 3.9974V12.6641C2 13.4007 2.59667 13.9974 3.33333 13.9974H12.6667C13.4033 13.9974 14 13.4007 14 12.6641V3.9974C14 3.26073 13.4033 2.66406 12.6667 2.66406Z"
      />
      <path
        d="M4.67642 8.48698C4.58442 8.48698 4.50975 8.56165 4.51042 8.65365C4.51042 8.74565 4.58509 8.82031 4.67709 8.82031C4.76909 8.82031 4.84375 8.74565 4.84375 8.65365C4.84375 8.56165 4.76909 8.48698 4.67642 8.48698"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6615 1.33594V4.0026"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.33333 1.33594V4.0026"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00454 8.48698C7.91254 8.48698 7.83788 8.56165 7.83854 8.65365C7.83854 8.74565 7.91321 8.82031 8.00521 8.82031C8.09721 8.82031 8.17188 8.74565 8.17188 8.65365C8.17188 8.56165 8.09721 8.48698 8.00454 8.48698"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3483 8.48698C11.2563 8.48698 11.1816 8.56165 11.1823 8.65365C11.1823 8.74565 11.257 8.82031 11.349 8.82031C11.441 8.82031 11.5156 8.74565 11.5156 8.65365C11.5156 8.56165 11.441 8.48698 11.3483 8.48698"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.67642 11.151C4.58442 11.151 4.50975 11.2257 4.51042 11.3177C4.51042 11.4097 4.58509 11.4844 4.67709 11.4844C4.76909 11.4844 4.84375 11.4097 4.84375 11.3177C4.84375 11.2257 4.76909 11.151 4.67642 11.151"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00454 11.151C7.91254 11.151 7.83788 11.2257 7.83854 11.3177C7.83854 11.4097 7.91321 11.4844 8.00521 11.4844C8.09721 11.4844 8.17188 11.4097 8.17188 11.3177C8.17188 11.2257 8.09721 11.151 8.00454 11.151"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 5.9974H14"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LogoIcon({ width = 27, height = 14, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 27 14" fill={fill} {...props}>
      <path
        d="M16.353 7.13397L12.9467 1.8125H15.9696L19.2499 7.13397L15.7807 12.4012H12.7578L16.353 7.13397Z"
        fill="white"
      />
      <path
        d="M22.147 7.07697L25.5533 12.3984L22.5304 12.3984L19.2501 7.07697L22.7193 1.80976L25.7422 1.80976L22.147 7.07697Z"
        fill="white"
      />
      <path
        d="M12.1216 9.1903C11.9424 9.60388 11.7149 10.0175 11.4392 10.431C11.1772 10.8446 10.8395 11.2168 10.4259 11.5477C10.0261 11.8786 9.54353 12.1474 8.97828 12.3542C8.41303 12.561 7.75817 12.6644 7.0137 12.6644C5.93835 12.6644 5.04912 12.4783 4.346 12.106C3.64289 11.72 3.07764 11.2444 2.65026 10.6792C2.22287 10.1002 1.91957 9.47291 1.74035 8.7974C1.57491 8.12188 1.49219 7.49462 1.49219 6.9156C1.49219 6.33659 1.57491 5.70932 1.74035 5.03381C1.91957 4.35829 2.22287 3.73792 2.65026 3.17269C3.07764 2.60746 3.64289 2.13874 4.346 1.76651C5.04912 1.3805 5.93835 1.1875 7.0137 1.1875C7.79953 1.1875 8.47507 1.2909 9.04032 1.49769C9.61935 1.70448 10.1088 1.9733 10.5086 2.30417C10.9084 2.63503 11.2393 3.02104 11.5012 3.4622C11.7632 3.88956 11.9769 4.33072 12.1423 4.78566L9.66071 5.36467C9.55042 5.04759 9.42634 4.76498 9.28848 4.51683C9.15061 4.25489 8.97828 4.03432 8.77148 3.8551C8.56468 3.66209 8.31653 3.51734 8.02701 3.42084C7.75128 3.31055 7.41351 3.25541 7.0137 3.25541C6.53117 3.25541 6.10379 3.35191 5.73155 3.54491C5.3731 3.72413 5.0698 3.97917 4.82164 4.31004C4.57348 4.6409 4.38736 5.02691 4.26328 5.46807C4.1392 5.90922 4.07716 6.39173 4.07716 6.9156C4.07716 7.43947 4.13231 7.92888 4.2426 8.38382C4.36668 8.82497 4.5528 9.21098 4.80096 9.54184C5.04912 9.85892 5.35242 10.114 5.71087 10.307C6.08311 10.4862 6.51738 10.5758 7.0137 10.5758C7.38593 10.5758 7.70992 10.5207 7.98565 10.4104C8.27517 10.3001 8.52332 10.1553 8.73012 9.9761C8.95071 9.7831 9.13683 9.56252 9.28848 9.31437C9.44013 9.06622 9.5711 8.81118 9.68139 8.54925L12.1216 9.1903Z"
        fill="white"
      />
    </svg>
  )
}

function ChipLight({ width = 34, height = 29, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 34 29" fill={fill} {...props}>
      <g filter="url(#filter0_dd_3572_73752)">
        <path
          d="M26.9041 2H7.7653C4.59003 2 2 4.61341 2 7.83137V21.0874C2 24.299 4.5838 26.9187 7.7653 26.9187H26.9041C30.0794 26.9187 32.6694 24.3053 32.6694 21.0874V7.82508C32.6694 4.61341 30.0856 2 26.9041 2ZM20.9582 18.7762C20.9582 19.1352 20.6656 19.4311 20.3107 19.4311H14.3587C14.0038 19.4311 13.7112 19.1352 13.7112 18.7762V16.0054V12.9071V10.1362C13.7112 9.77726 14.0038 9.48129 14.3587 9.48129H20.3107C20.6656 9.48129 20.9582 9.77097 20.9582 10.1362V12.9071V16.0054V18.7762ZM12.3601 10.1299V12.9008C12.3601 13.3668 12.0613 13.7635 11.7126 13.7635H3.35727V7.82508C3.35727 7.78729 3.3635 7.75581 3.3635 7.71802H11.7126C12.0613 7.71802 12.3601 8.11475 12.3601 8.58076V10.1299ZM3.35727 21.0811V15.1426H11.7126C12.0613 15.1426 12.3601 15.5394 12.3601 16.0054V18.7762V20.3254C12.3601 20.7914 12.0613 21.1881 11.7126 21.1881H3.3635C3.3635 21.1503 3.35727 21.1188 3.35727 21.0811ZM31.3121 7.82508V13.7635H22.9568C22.6081 13.7635 22.3093 13.3668 22.3093 12.9008V10.1299V8.58076C22.3093 8.11475 22.6081 7.71802 22.9568 7.71802H31.3059C31.3059 7.75581 31.3121 7.79359 31.3121 7.82508ZM22.3155 18.7762V16.0054C22.3155 15.5394 22.6144 15.1426 22.963 15.1426H31.3121V21.0811C31.3121 21.1188 31.3059 21.1503 31.3059 21.1881H22.9568C22.6081 21.1881 22.3093 20.7914 22.3093 20.3254V18.7762H22.3155ZM7.7653 3.37283H26.9041C28.8217 3.37283 30.4529 4.61971 31.0569 6.35149H22.9568C21.9606 6.35149 21.1388 7.17015 20.9831 8.23441C20.7715 8.15884 20.5473 8.10846 20.3045 8.10846H14.3524C14.1158 8.10846 13.8855 8.15884 13.6738 8.23441C13.5306 7.17015 12.7088 6.35149 11.7126 6.35149H3.61254C4.21646 4.61971 5.84768 3.37283 7.7653 3.37283ZM26.9041 25.5396H7.7653C5.84768 25.5396 4.21646 24.2927 3.61254 22.5609H11.7126C12.7088 22.5609 13.5306 21.7423 13.6862 20.678C13.8979 20.7536 14.1221 20.804 14.3649 20.804H20.317C20.5536 20.804 20.7839 20.7536 20.9956 20.678C21.145 21.7423 21.9669 22.5609 22.9692 22.5609H31.0693C30.4529 24.2927 28.8217 25.5396 26.9041 25.5396Z"
          fill="url(#paint0_linear_3572_73752)"
          fillOpacity="0.6"
          shapeRendering="crispEdges"
        />
      </g>
      <defs>
        <filter
          id="filter0_dd_3572_73752"
          x="0.697716"
          y="0.697716"
          width="33.2764"
          height="27.5264"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dx="-0.302284" dy="-0.302284" />
          <feGaussianBlur stdDeviation="0.5" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.79 0" />
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_3572_73752" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dx="0.302284" dy="0.302284" />
          <feGaussianBlur stdDeviation="0.5" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
          <feBlend
            mode="normal"
            in2="effect1_dropShadow_3572_73752"
            result="effect2_dropShadow_3572_73752"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect2_dropShadow_3572_73752"
            result="shape"
          />
        </filter>
        <linearGradient
          id="paint0_linear_3572_73752"
          x1="2"
          y1="2"
          x2="33.0687"
          y2="26.5733"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="white" stopOpacity="0.8" />
          <stop offset="1" stopColor="white" stopOpacity="0.36" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function Visa({ width = 49, height = 16, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 49 16" fill={fill} {...props}>
      <mask
        id="mask0_3610_24731"
        /*  style={{ 'mask-type': 'luminance' }} */
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="49"
        height="16"
      >
        <path d="M48.3795 0H0V15.3911H48.3795V0Z" fill="white" />
      </mask>
      <g mask="url(#mask0_3610_24731)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M17.0391 15.1613L19.4928 0.265625H23.4103L20.9593 15.1621L17.0391 15.1613Z"
          fill="white"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M35.17 0.634498C34.3953 0.334493 33.1712 0 31.6557 0C27.7835 0 25.0598 2.02847 25.0439 4.92914C25.0116 7.07034 26.9941 8.25664 28.4772 8.97161C29.9934 9.7029 30.5094 10.1783 30.5094 10.8254C30.4929 11.8244 29.2818 12.2835 28.1562 12.2835C26.5918 12.2835 25.7507 12.047 24.4784 11.4918L23.9625 11.2526L23.4141 14.5998C24.3323 15.0114 26.0263 15.3752 27.7828 15.3911C31.8955 15.3911 34.5722 13.3931 34.6048 10.3022C34.6211 8.60783 33.5728 7.30583 31.314 6.24709C29.9438 5.56513 29.1062 5.10529 29.1062 4.40663C29.1227 3.77436 29.8143 3.12355 31.3622 3.12355C32.6379 3.09165 33.5728 3.39166 34.28 3.69426L34.6378 3.85149L35.1696 0.635245L35.17 0.634498Z"
          fill="white"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M40.3827 9.88398C40.7065 9.02958 41.9473 5.71764 41.9473 5.71764C41.9306 5.74953 42.271 4.84358 42.4631 4.29178L42.7386 5.57413C42.7386 5.57413 43.4785 9.1412 43.6413 9.88398H40.3827ZM45.2221 0.265625H42.1913C41.2564 0.265625 40.5448 0.533736 40.1432 1.50087L34.3203 15.1621H38.4325C38.4325 15.1621 39.1104 13.3242 39.2572 12.9289H44.2887C44.3989 13.4522 44.7556 15.1621 44.7556 15.1621H48.3854L45.2221 0.265625Z"
          fill="white"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M13.7773 0.265625L9.93762 10.4243L9.51883 8.36245C8.81132 5.98576 6.5849 3.40141 4.10156 2.11907L7.61615 15.1458H11.761L17.9221 0.265625H13.7773Z"
          fill="white"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M6.3685 0.266361H0.0647477L0 0.566363C4.91779 1.80495 8.1761 4.78387 9.51315 8.36392L8.14373 1.51645C7.9157 0.565625 7.22476 0.297517 6.36783 0.265625L6.3685 0.266361Z"
          fill="#B7C2D2"
        />
      </g>
    </svg>
  )
}

function MasterCard({ width = 37, height = 29, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 29" fill={fill} {...props}>
      <path
        d="M36.3331 28.3695V28.4433H36.4019C36.4146 28.4437 36.4272 28.4402 36.4388 28.4341C36.443 28.4306 36.4468 28.4264 36.4491 28.4214C36.4514 28.4164 36.4526 28.411 36.4526 28.4057C36.4526 28.4003 36.4514 28.3949 36.4491 28.3899C36.4468 28.3853 36.443 28.3811 36.4388 28.378C36.4276 28.3715 36.4146 28.368 36.4019 28.3688H36.3331V28.3695ZM36.4026 28.3173C36.4318 28.3154 36.461 28.3238 36.4853 28.3411C36.4949 28.3492 36.5025 28.3592 36.5075 28.3703C36.5125 28.3818 36.5148 28.3941 36.5141 28.4064C36.5145 28.4172 36.5125 28.428 36.5087 28.4379C36.5048 28.4476 36.4987 28.4568 36.491 28.4641C36.4726 28.4802 36.4491 28.4898 36.4249 28.4917L36.5171 28.597H36.4461L36.3611 28.4925H36.3335V28.597H36.2743V28.3173H36.4034H36.4026ZM36.3842 28.6935C36.4153 28.6939 36.4461 28.6873 36.4745 28.675C36.5022 28.6631 36.5271 28.6462 36.5483 28.6247C36.5698 28.6036 36.5867 28.5786 36.5986 28.5509C36.6228 28.4925 36.6228 28.4264 36.5986 28.368C36.5867 28.3403 36.5694 28.3154 36.5483 28.2939C36.5271 28.2727 36.5022 28.2558 36.4745 28.2439C36.4461 28.232 36.4149 28.2262 36.3842 28.2266C36.3523 28.2262 36.3212 28.232 36.2916 28.2439C36.2635 28.2554 36.2378 28.2727 36.2163 28.2939C36.1836 28.3277 36.1617 28.3699 36.1529 28.416C36.144 28.4622 36.149 28.5094 36.1671 28.5528C36.1782 28.5805 36.1951 28.6055 36.2163 28.6266C36.2378 28.6481 36.2635 28.665 36.2916 28.677C36.3208 28.6892 36.3523 28.6954 36.3842 28.6954M36.3842 28.1594C36.4653 28.1594 36.5429 28.1909 36.6009 28.2481C36.6286 28.2754 36.6509 28.3081 36.6662 28.3438C36.682 28.3807 36.6901 28.4207 36.6901 28.4606C36.6901 28.501 36.682 28.5409 36.6662 28.5778C36.6505 28.6135 36.6286 28.6462 36.6009 28.6735C36.5725 28.7008 36.5394 28.7227 36.5037 28.7384C36.4657 28.7546 36.4249 28.7626 36.3842 28.7623C36.3423 28.7626 36.3012 28.7546 36.2632 28.7384C36.2267 28.7231 36.1932 28.7012 36.1648 28.6735C36.1375 28.6451 36.1156 28.6112 36.1006 28.5747C36.0849 28.5375 36.0768 28.4979 36.0768 28.4575C36.0768 28.4176 36.0849 28.3776 36.1006 28.3407C36.116 28.3046 36.1379 28.2723 36.1659 28.2447C36.194 28.217 36.227 28.1947 36.2639 28.1801C36.3023 28.164 36.3435 28.1559 36.385 28.1563M8.12637 27.0792C8.12637 26.5459 8.47527 26.1078 9.0455 26.1078C9.58998 26.1078 9.95771 26.5271 9.95771 27.0792C9.95771 27.6314 9.58998 28.0506 9.0455 28.0506C8.47527 28.0506 8.12637 27.6126 8.12637 27.0792ZM10.5787 27.0792V25.5618H9.92005V25.9315C9.71102 25.6583 9.3944 25.4869 8.96327 25.4869C8.11446 25.4869 7.44816 26.154 7.44816 27.08C7.44816 28.006 8.11408 28.6731 8.96327 28.6731C9.39402 28.6731 9.71102 28.5017 9.92005 28.2285V28.597H10.5779V27.0792H10.5787ZM32.8333 27.0792C32.8333 26.5459 33.1822 26.1078 33.7525 26.1078C34.2977 26.1078 34.6647 26.5271 34.6647 27.0792C34.6647 27.6314 34.2977 28.0506 33.7525 28.0506C33.1822 28.0506 32.8333 27.6126 32.8333 27.0792ZM35.2864 27.0792V24.3438H34.627V25.9315C34.4184 25.6583 34.1014 25.4869 33.6706 25.4869C32.8214 25.4869 32.1555 26.154 32.1555 27.08C32.1555 28.006 32.821 28.6731 33.6706 28.6731C34.1014 28.6731 34.4184 28.5017 34.627 28.2285V28.597H35.2864V27.0792ZM18.7532 26.0767C19.1778 26.0767 19.4503 26.3434 19.5198 26.8126H17.9482C18.0185 26.3745 18.2837 26.0767 18.7532 26.0767ZM18.7667 25.4854C17.8791 25.4854 17.2581 26.1321 17.2581 27.0785C17.2581 28.0429 17.904 28.6716 18.8109 28.6716C19.267 28.6716 19.6846 28.5574 20.0524 28.2462L19.7296 27.7574C19.4756 27.9607 19.1525 28.0748 18.8485 28.0748C18.4239 28.0748 18.0374 27.8781 17.9424 27.3317H20.1915C20.198 27.2498 20.2045 27.1668 20.2045 27.0781C20.198 26.1324 19.6139 25.485 18.7663 25.485M26.7184 27.0781C26.7184 26.5451 27.0673 26.1071 27.6371 26.1071C28.182 26.1071 28.5497 26.5263 28.5497 27.0781C28.5497 27.6302 28.182 28.0495 27.6371 28.0495C27.0673 28.0495 26.718 27.6114 26.718 27.0781M29.1703 27.0781V25.5618H28.512V25.9315C28.3026 25.6583 27.9864 25.4869 27.5553 25.4869C26.7064 25.4869 26.0402 26.154 26.0402 27.08C26.0402 28.006 26.7061 28.6731 27.5553 28.6731C27.9864 28.6731 28.3026 28.5017 28.512 28.2285V28.597H29.1706V27.0792L29.1703 27.0781ZM22.9988 27.0781C22.9988 27.9984 23.6386 28.6712 24.6146 28.6712C25.0707 28.6712 25.3746 28.5697 25.7035 28.3096L25.3873 27.7763C25.1399 27.9542 24.8801 28.0495 24.5934 28.0495C24.0678 28.0429 23.6812 27.6621 23.6812 27.0781C23.6812 26.494 24.0678 26.1136 24.5934 26.1071C24.8793 26.1071 25.1391 26.202 25.3873 26.3803L25.7035 25.8469C25.3742 25.5868 25.0703 25.485 24.6146 25.485C23.6386 25.485 22.9988 26.1578 22.9988 27.0781ZM31.4896 25.485C31.1096 25.485 30.8621 25.6633 30.6911 25.9295V25.5618H30.0383V28.5951H30.6977V26.8948C30.6977 26.393 30.9132 26.114 31.3436 26.114C31.4846 26.1121 31.6249 26.1378 31.7555 26.1905L31.9588 25.5684C31.8128 25.5111 31.6229 25.4857 31.4892 25.4857M13.8352 25.8031C13.5182 25.5937 13.0817 25.4857 12.5998 25.4857C11.8325 25.4857 11.3383 25.8542 11.3383 26.4567C11.3383 26.9513 11.7064 27.2564 12.3835 27.3517L12.6947 27.3962C13.0559 27.447 13.2265 27.5423 13.2265 27.7136C13.2265 27.948 12.9864 28.0817 12.536 28.0817C12.0799 28.0817 11.7506 27.9357 11.5285 27.7644L11.2192 28.2789C11.5804 28.5455 12.0365 28.6723 12.5307 28.6723C13.4052 28.6723 13.912 28.26 13.912 27.6825C13.912 27.1492 13.5132 26.8702 12.8538 26.7749L12.5437 26.7299C12.2586 26.6931 12.03 26.6354 12.03 26.4322C12.03 26.2104 12.2455 26.0771 12.6067 26.0771C12.9933 26.0771 13.3676 26.2231 13.5508 26.3369L13.836 25.8039L13.8352 25.8031ZM22.3337 25.4861C21.9536 25.4861 21.7062 25.6644 21.5356 25.9307V25.5618H20.8831V28.5951H21.5417V26.8948C21.5417 26.393 21.7569 26.114 22.1877 26.114C22.3287 26.1121 22.4685 26.1378 22.5996 26.1905L22.8025 25.5684C22.6568 25.5111 22.4666 25.4857 22.3333 25.4857M16.7128 25.5618H15.6362V24.6415H14.9703V25.5618H14.3559V26.1647H14.9703V27.5484C14.9703 28.2524 15.2431 28.6716 16.022 28.6716C16.3078 28.6716 16.6371 28.5828 16.8462 28.4372L16.656 27.8723C16.4592 27.9861 16.2441 28.0437 16.0727 28.0437C15.7434 28.0437 15.6362 27.8404 15.6362 27.5361V26.1655H16.7128V25.5618ZM6.86603 28.5959V26.6923C6.86603 25.9753 6.40953 25.493 5.67446 25.4865C5.28752 25.48 4.88867 25.6006 4.6097 26.026C4.40067 25.6898 4.07136 25.4865 3.60872 25.4865C3.28518 25.4865 2.96895 25.5818 2.72149 25.9369V25.5618H2.0625V28.5951H2.72687V26.9132C2.72687 26.3868 3.01813 26.1071 3.46847 26.1071C3.90614 26.1071 4.12708 26.3926 4.12708 26.9067V28.5947H4.79298V26.9129C4.79298 26.3864 5.09693 26.1067 5.53421 26.1067C5.98378 26.1067 6.19858 26.3922 6.19858 26.9063V28.5947L6.86603 28.5959Z"
        fill="#363940"
      />
      <path
        d="M36.7192 18.5063V18.0625H36.6039L36.4706 18.3672L36.3376 18.0625H36.222V18.5063H36.3038V18.172L36.4287 18.4606H36.5136L36.6385 18.1712V18.5063H36.7196H36.7192ZM35.9876 18.5063V18.1386H36.1351V18.0636H35.7578V18.1386H35.9054V18.5063H35.9868H35.9876Z"
        fill="#363940"
      />
      <path d="M23.5907 20.4028H13.6094V2.4375H23.5907V20.4028Z" fill="#FF5E00" />
      <path
        d="M14.2556 11.4257C14.2556 7.78148 15.9594 4.53495 18.6122 2.44308C16.6041 0.856894 14.1203 -0.0038297 11.5627 1.28099e-05C5.26295 1.28099e-05 0.15625 5.11554 0.15625 11.4257C0.15625 17.7359 5.26295 22.8514 11.5627 22.8514C14.1203 22.8549 16.6041 21.9942 18.6122 20.4084C15.9597 18.3165 14.2556 15.07 14.2556 11.4257Z"
        fill="#ED0006"
      />
      <path
        d="M37.0743 11.4257C37.0743 17.7359 31.9676 22.8514 25.6678 22.8514C23.1102 22.8549 20.6261 21.9942 18.6172 20.4084C21.2712 18.3161 22.975 15.07 22.975 11.4257C22.975 7.78109 21.2712 4.53495 18.6172 2.44308C20.6261 0.856894 23.1102 -0.0038297 25.6678 1.28099e-05C31.9676 1.28099e-05 37.0743 5.11554 37.0743 11.4257Z"
        fill="#F9A000"
      />
    </svg>
  )
}

function Elo({ width = 55, height = 20, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 55 20" fill={fill} {...props}>
      <path
        d="M15.8329 11.1094C15.2716 13.8147 12.8349 15.849 9.91448 15.849C9.24443 15.849 8.59947 15.7416 7.9977 15.5437L6.65625 19.4797C7.67999 19.8162 8.77533 19.9983 9.91448 19.9983C14.8786 19.9983 19.0195 16.539 19.9737 11.942L15.8329 11.1094Z"
        fill="#EC412A"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M39.9039 2.21875V13.5993L41.9462 14.4179L40.9801 16.6625L38.9604 15.8507C38.5063 15.6603 38.199 15.3702 37.9655 15.0425C37.7413 14.7072 37.5751 14.249 37.5751 13.6306V2.21875H39.9039ZM24.4148 10.6771C24.4655 7.4226 27.2371 4.82472 30.6002 4.87457C33.4546 4.91786 35.8197 6.85119 36.4409 9.4226L25.4009 13.9854C24.7596 13.0373 24.3952 11.8968 24.4148 10.6771ZM26.9409 11.1334C26.9257 10.9968 26.915 10.8568 26.9191 10.7156C26.9507 8.79811 28.5825 7.2681 30.5639 7.29987C31.6424 7.3138 32.6001 7.79138 33.2475 8.53054L26.9409 11.1334ZM33.015 13.2463C32.3497 13.8721 31.4474 14.2535 30.4511 14.2398C29.7683 14.2287 29.1355 14.031 28.5976 13.7016L27.2639 15.7565C28.1773 16.3148 29.2542 16.6451 30.4153 16.6625C32.1054 16.6868 33.6457 16.0448 34.7658 14.9848L33.015 13.2463ZM48.4037 7.29981C48.0059 7.29981 47.6236 7.36199 47.2664 7.47793L46.4717 5.17524C47.0783 4.9794 47.7278 4.87302 48.4037 4.87302C51.3534 4.87302 53.8141 6.89915 54.3784 9.59064L51.9184 10.0756C51.5869 8.49157 50.1393 7.29981 48.4037 7.29981ZM44.3648 15.1835L46.027 13.3659C45.2846 12.7304 44.8172 11.8022 44.8172 10.7676C44.8172 9.73401 45.2846 8.80626 46.0263 8.17118L44.3629 6.35356C43.1018 7.43352 42.3073 9.01155 42.3073 10.7676C42.3073 12.5258 43.1024 14.1032 44.3648 15.1835ZM48.4036 14.2366C50.1376 14.2366 51.585 13.0459 51.9184 11.4642L54.3776 11.9512C53.8106 14.6398 51.3507 16.6632 48.4036 16.6632C47.7272 16.6632 47.0768 16.5564 46.4686 16.3597L47.2652 14.0578C47.623 14.1734 48.0055 14.2366 48.4036 14.2366Z"
        fill="white"
      />
      <path
        d="M3.06883 17.7743L5.54895 14.572C4.44189 13.4522 3.74316 11.8174 3.74316 9.99523C3.74316 8.17438 4.44124 6.53961 5.54797 5.42071L3.06655 2.21875C1.18543 4.12118 0 6.90011 0 9.99523C0 13.092 1.18716 15.8719 3.06883 17.7743Z"
        fill="#1BA7DE"
      />
      <path
        d="M7.99579 4.45063C8.59751 4.25334 9.24121 4.14623 9.91099 4.14623C12.834 4.14623 15.2722 6.18309 15.8316 8.88889L19.9737 8.06036C19.0233 3.46168 14.8797 0 9.91099 0C8.7734 0 7.67841 0.181795 6.65625 0.516688L7.99579 4.45063Z"
        fill="#FECA2F"
      />
    </svg>
  )
}

function Dinersclub({ width = 36, height = 29, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 36 29" fill={fill} {...props}>
      <path
        d="M21.09 28.7809C28.8851 28.8186 36 22.3653 36 14.515C36 5.93098 28.8851 -0.0032029 21.09 1.29696e-06H14.3813C6.49331 -0.0032029 0 5.93258 0 14.515C0 22.3669 6.49331 28.8186 14.3813 28.7809H21.09Z"
        fill="#0079BE"
      />
      <path
        d="M14.4109 1.1875C7.20224 1.1899 1.36178 7.08563 1.35938 14.3624C1.36178 21.6383 7.20224 27.534 14.4109 27.5364C21.6203 27.534 27.4632 21.6383 27.464 14.3624C27.4632 7.08563 21.6211 1.1899 14.4109 1.1875ZM6.13844 14.3624C6.13692 12.6799 6.64299 11.0362 7.59051 9.6459C8.53803 8.25563 9.88292 7.18355 11.4494 6.56976V22.1542C9.88279 21.5408 8.53774 20.469 7.59018 19.0788C6.64262 17.6886 6.13664 16.0448 6.13844 14.3624ZM17.3716 22.1574V6.56895C18.9392 7.18187 20.2853 8.25387 21.2335 9.64459C22.1817 11.0353 22.6879 12.68 22.6857 14.3632C22.6875 16.0463 22.1812 17.6908 21.2331 19.0815C20.2849 20.4721 18.939 21.5442 17.3716 22.1574Z"
        fill="white"
      />
      <path
        d="M21.09 28.7809C28.8851 28.8186 36 22.3653 36 14.515C36 5.93098 28.8851 -0.0032029 21.09 1.29696e-06H14.3813C6.49331 -0.0032029 0 5.93258 0 14.515C0 22.3669 6.49331 28.8186 14.3813 28.7809H21.09Z"
        fill="#0079BE"
      />
      <path
        d="M14.4109 1.1875C7.20224 1.1899 1.36178 7.08563 1.35938 14.3624C1.36178 21.6383 7.20224 27.534 14.4109 27.5364C21.6203 27.534 27.4632 21.6383 27.464 14.3624C27.4632 7.08563 21.6211 1.1899 14.4109 1.1875ZM6.13844 14.3624C6.13692 12.6799 6.64299 11.0362 7.59051 9.6459C8.53803 8.25563 9.88292 7.18355 11.4494 6.56976V22.1542C9.88279 21.5408 8.53774 20.469 7.59018 19.0788C6.64262 17.6886 6.13664 16.0448 6.13844 14.3624ZM17.3716 22.1574V6.56895C18.9392 7.18187 20.2853 8.25387 21.2335 9.64459C22.1817 11.0353 22.6879 12.68 22.6857 14.3632C22.6875 16.0463 22.1812 17.6908 21.2331 19.0815C20.2849 20.4721 18.939 21.5442 17.3716 22.1574Z"
        fill="white"
      />
    </svg>
  )
}

function Hipercard({ width = 55, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 55 24" fill={fill} {...props}>
      <path
        d="M22.9747 23.992L0 24V23.9448C0 23.9143 0.0365179 23.7167 0.0814059 23.5054C0.126294 23.2945 0.19591 22.9587 0.236234 22.7592C0.276557 22.56 0.345411 22.2212 0.389157 22.0068C0.433285 21.7921 0.506321 21.4345 0.551589 21.2122C0.596857 20.9898 0.667614 20.6388 0.709078 20.432C0.750542 20.2249 0.819776 19.886 0.862762 19.6793C0.905748 19.4721 0.979167 19.1146 1.02596 18.8847C1.07275 18.6547 1.14388 18.3036 1.18383 18.1045C1.22377 17.905 1.28768 17.5977 1.32534 17.4214C1.363 17.2452 1.41131 17.0068 1.43223 16.8918C1.45315 16.7768 1.52163 16.4384 1.58363 16.1391C1.64602 15.8402 1.71488 15.5017 1.73656 15.3867C1.75824 15.2718 1.82748 14.9329 1.88986 14.634C1.95263 14.3351 2.02148 13.9966 2.04278 13.8816C2.06447 13.7667 2.1337 13.4278 2.19685 13.1289C2.26 12.83 2.32809 12.4976 2.34825 12.3903C2.36804 12.2829 2.42357 12.0069 2.47074 11.7769C2.51791 11.5469 2.60731 11.1144 2.66932 10.8155C2.7317 10.5166 2.83784 9.99574 2.90555 9.65878C2.97326 9.32144 3.05391 8.92015 3.0851 8.76671C3.11629 8.61327 3.1726 8.3376 3.21064 8.15332C3.2483 7.96941 3.31677 7.63702 3.3628 7.41467C3.40883 7.19269 3.48338 6.8287 3.52903 6.60635C3.57468 6.38437 3.64468 6.03941 3.68462 5.8399C3.72495 5.64077 3.79342 5.30838 3.83717 5.10125C3.88091 4.89451 3.95585 4.53052 4.00378 4.29293C4.05209 4.05535 4.13274 3.69171 4.18296 3.48459C4.23317 3.27746 4.30469 3.02693 4.34121 2.92718C4.3781 2.82742 4.47929 2.61154 4.5664 2.44706L4.72465 2.14819L4.86845 1.95932C4.94757 1.85538 5.08908 1.69127 5.18266 1.59456C5.27624 1.49747 5.43412 1.35204 5.5334 1.27094C5.63269 1.18946 5.77686 1.0798 5.85332 1.02725C5.92978 0.974331 6.07967 0.882189 6.18694 0.822031C6.29384 0.761873 6.4441 0.683065 6.52056 0.647274C6.59702 0.611103 6.75336 0.545231 6.86825 0.500683C6.98275 0.456136 7.20186 0.381891 7.35479 0.335059C7.50771 0.288608 7.79454 0.218538 7.99273 0.17894C8.19054 0.139723 8.50324 0.0875634 8.68773 0.0628149L9.02287 0.0175222L32.0116 0.00876108L55 0V0.0552157C55 0.0860562 54.9631 0.283661 54.9182 0.494595C54.8729 0.705528 54.7976 1.06648 54.7508 1.29645C54.7037 1.52643 54.6352 1.8588 54.5983 2.03508C54.5618 2.21137 54.4918 2.55025 54.4435 2.78784C54.3951 3.02542 54.3206 3.38903 54.278 3.59616C54.2354 3.8029 54.1665 4.14177 54.1247 4.34852C54.0828 4.55564 54.0136 4.89451 53.9706 5.10125C53.9273 5.30838 53.8607 5.63429 53.8219 5.82619C53.7835 6.01771 53.7135 6.36266 53.6667 6.59263C53.6199 6.82261 53.5449 7.18621 53.4997 7.40095C53.4548 7.61531 53.3859 7.94771 53.3471 8.1396C53.3083 8.33112 53.2383 8.67608 53.1919 8.90605C53.1451 9.13602 53.0702 9.49963 53.0253 9.71437C52.98 9.92911 52.9131 10.255 52.8758 10.4389C52.8389 10.6232 52.7693 10.9682 52.721 11.2058C52.6731 11.4434 52.6031 11.7883 52.5654 11.9722C52.5277 12.1561 52.4604 12.4824 52.4159 12.6968C52.3714 12.9115 52.2953 13.2816 52.247 13.5192C52.1983 13.7568 52.1291 14.0953 52.0929 14.2719C52.0564 14.4482 51.9883 14.7806 51.9415 15.0106C51.8947 15.2405 51.8206 15.6042 51.7764 15.8189C51.7319 16.0333 51.6627 16.3721 51.6224 16.5713C51.5817 16.7708 51.5113 17.1157 51.4656 17.3377C51.4204 17.5601 51.3458 17.924 51.3005 18.146C51.2553 18.3684 51.1872 18.7008 51.1491 18.8847C51.1115 19.0689 51.0426 19.4074 50.9958 19.6374C50.9494 19.8674 50.8737 20.2298 50.8277 20.4427L50.744 20.8299L50.644 21.0976C50.5892 21.2449 50.5066 21.441 50.4606 21.5328C50.415 21.6249 50.3214 21.7871 50.2529 21.8933C50.1844 21.9999 50.089 22.1362 50.041 22.1964C49.9927 22.2566 49.8478 22.4119 49.7188 22.5417L49.4845 22.7778L49.2589 22.9385C49.1345 23.0268 49.001 23.117 48.9618 23.1384C48.9222 23.1597 48.7727 23.2362 48.6293 23.3082C48.4859 23.3805 48.2832 23.4719 48.1789 23.5123C48.0747 23.5522 47.8681 23.62 47.7202 23.6634C47.5722 23.7068 47.4132 23.7491 47.3675 23.7582C47.3215 23.767 47.1621 23.7997 47.0134 23.8313C46.8646 23.8629 46.5645 23.9101 46.3461 23.9364L45.9494 23.9836L22.9747 23.992ZM14.8005 18.0348H15.3985L15.4156 17.9907C15.4247 17.9663 15.4323 17.9092 15.4323 17.8639C15.4323 17.8186 15.4521 17.6533 15.4761 17.4968C15.5001 17.3403 15.5567 16.9806 15.6016 16.6969C15.6465 16.4132 15.7142 15.9868 15.7515 15.7492C15.7888 15.5113 15.8344 15.2074 15.8527 15.073C15.871 14.939 15.8934 14.8293 15.9025 14.8293C15.9117 14.8293 15.9501 14.8883 15.9885 14.9611L16.0581 15.0928L16.2122 15.2485L16.3662 15.4039L16.5561 15.48L16.7459 15.5562L16.9719 15.5859L17.1978 15.6152L17.485 15.5973L17.7722 15.5798L18.083 15.4991L18.3938 15.4183L18.5604 15.3422C18.6521 15.3003 18.8149 15.2086 18.9218 15.1389L19.1166 15.0117L19.298 14.8297C19.3977 14.7299 19.5388 14.5697 19.6107 14.4733C19.683 14.3774 19.7424 14.2921 19.7424 14.2833C19.7424 14.275 19.7777 14.2156 19.8211 14.1512C19.8645 14.0873 19.9531 13.9095 20.0185 13.756C20.0836 13.603 20.1852 13.3269 20.2445 13.143L20.3522 12.8083L20.4081 12.5186C20.4385 12.3594 20.4781 12.0959 20.4956 11.9334L20.5275 11.6375L20.5089 11.387L20.4906 11.1361L20.4328 10.8852L20.3746 10.6343L20.2806 10.4466L20.1867 10.2585L20.0052 10.0658L19.8238 9.87316L19.6092 9.76196L19.3947 9.65041L19.1584 9.59369L18.9218 9.53694L18.6856 9.51981L18.4494 9.50229L18.1861 9.53276L17.9225 9.56285L17.7079 9.61804L17.493 9.67289L17.3062 9.75968C17.2035 9.80728 17.054 9.88799 16.9741 9.93939C16.8943 9.99079 16.8117 10.0498 16.7912 10.0704C16.7702 10.0913 16.7204 10.1298 16.6801 10.156L16.607 10.204L16.658 9.95919C16.6862 9.82441 16.7098 9.69876 16.7101 9.67972L16.7113 9.6447H16.2015H15.6918L15.6024 10.209C15.5533 10.5197 15.4757 10.9994 15.4301 11.2754C15.384 11.5511 15.3152 11.9654 15.2768 12.1953C15.2383 12.4253 15.1695 12.8327 15.1238 13.1011C15.0786 13.3692 15.0032 13.796 14.9568 14.0488C14.9104 14.3016 14.8427 14.6717 14.8058 14.8712C14.7693 15.0703 14.7001 15.4465 14.6525 15.7073C14.605 15.9678 14.5281 16.3816 14.4821 16.6272C14.4361 16.8724 14.3615 17.2612 14.3159 17.4911C14.2706 17.7211 14.2265 17.9374 14.2181 17.972L14.2029 18.0348H14.8005ZM17.3747 14.8118L17.1423 14.8259L16.9905 14.7993L16.8387 14.7722L16.6847 14.7018L16.5306 14.6313L16.4229 14.5282L16.3153 14.425L16.2533 14.2856C16.219 14.2091 16.1749 14.0789 16.1555 13.9963L16.1201 13.8463L16.1342 13.606L16.1487 13.3657L16.2202 12.9896C16.2597 12.7824 16.3305 12.3937 16.3773 12.1256C16.4245 11.8572 16.4956 11.4639 16.5359 11.2518L16.6086 10.8661L16.768 10.7333C16.8555 10.6602 16.9947 10.5619 17.0765 10.5155L17.226 10.4306L17.4204 10.37L17.6151 10.3099L17.8654 10.295L18.1157 10.2802L18.3193 10.3239L18.5232 10.3674L18.667 10.4336L18.8107 10.5002L18.9313 10.6217L19.0519 10.7432L19.117 10.8719C19.1527 10.9427 19.2029 11.0812 19.2288 11.1799L19.2752 11.3588L19.2611 11.8884L19.2467 12.4181L19.1752 12.731C19.136 12.9035 19.0611 13.1666 19.0093 13.3166L18.9142 13.5889L18.7982 13.8093C18.7347 13.9304 18.6361 14.0945 18.5798 14.1733C18.5232 14.2525 18.4334 14.3545 18.3797 14.4006C18.3261 14.4467 18.2367 14.519 18.1804 14.5609L18.0785 14.6371L17.8426 14.7174L17.6068 14.7981L17.3747 14.8118ZM23.1485 15.5783L23.4544 15.5817L23.7602 15.5539C23.9284 15.5383 24.2038 15.5063 24.3719 15.4827C24.5401 15.4587 24.8307 15.4058 25.0178 15.3643L25.3575 15.2896L25.3747 15.164C25.3838 15.0947 25.4222 14.8891 25.4595 14.7067L25.5272 14.3755L25.5124 14.3603L25.4975 14.3454L25.3933 14.3957C25.3362 14.4235 25.1582 14.4893 24.9977 14.5422L24.7063 14.6386L24.4001 14.6984L24.0938 14.7578L23.6073 14.7585L23.1208 14.7597L22.9538 14.706C22.8621 14.6767 22.727 14.623 22.654 14.5868L22.5209 14.5206L22.4109 14.4212L22.301 14.3218L22.2154 14.1714L22.1298 14.0214L22.0762 13.8329L22.0221 13.6448L22.0218 13.2961L22.0214 12.9477L22.0693 12.637L22.1169 12.3259L22.5353 12.3065L22.9538 12.2867L24.5005 12.2966L26.0472 12.3065L26.094 12.1081C26.1195 11.9989 26.1591 11.7731 26.1811 11.6063L26.2218 11.3032L26.2226 11.0481L26.2234 10.793L26.1796 10.6027L26.1355 10.4123L26.0628 10.2863C26.0225 10.217 25.9521 10.1164 25.9057 10.0631C25.8597 10.0098 25.7771 9.93445 25.7224 9.89561C25.668 9.85677 25.5607 9.79206 25.4842 9.75132L25.345 9.67707L25.1023 9.61844L24.8592 9.55978L24.5598 9.53085L24.2608 9.50229L23.9828 9.52058L23.7047 9.53847L23.3711 9.60282L23.0371 9.66717L22.8286 9.75055C22.7141 9.79662 22.5387 9.88038 22.4394 9.93711C22.3402 9.99346 22.2025 10.0856 22.1336 10.1412C22.0647 10.1972 21.9457 10.3061 21.8688 10.383C21.792 10.4599 21.6783 10.5981 21.6162 10.6898C21.5542 10.782 21.4591 10.945 21.4047 11.0523C21.3507 11.1597 21.28 11.3101 21.248 11.3866C21.2157 11.4635 21.1575 11.6204 21.1179 11.7354C21.0787 11.8504 21.0171 12.0697 20.981 12.2231C20.9448 12.3762 20.8954 12.6286 20.871 12.784L20.8265 13.0657L20.8269 13.4807L20.8277 13.8954L20.8699 14.0766C20.8931 14.1764 20.9376 14.3267 20.9684 14.4113C20.9996 14.4954 21.057 14.6207 21.0962 14.69C21.1354 14.7589 21.2191 14.8701 21.2819 14.9367C21.345 15.0033 21.4591 15.1046 21.5356 15.1617C21.6121 15.2188 21.7482 15.2992 21.8384 15.3403L22.0016 15.4149L22.2295 15.4701C22.355 15.5002 22.5441 15.5364 22.6502 15.5501C22.7559 15.5638 22.9804 15.5763 23.1485 15.5783ZM23.6723 11.6516C22.9024 11.6516 22.2724 11.6459 22.2724 11.6394C22.2724 11.6326 22.3055 11.5355 22.3455 11.4232C22.3858 11.3112 22.4562 11.1445 22.5022 11.0527L22.5859 10.8859L22.77 10.7024L22.9538 10.5189L23.1345 10.4325C23.2341 10.3849 23.3654 10.3327 23.4266 10.3171C23.4878 10.3011 23.6628 10.2805 23.8158 10.2706L24.0938 10.2527L24.3072 10.2802L24.521 10.308L24.6762 10.3792L24.8314 10.4504L24.9163 10.5421C24.9631 10.5928 25.019 10.6674 25.0403 10.7077L25.0791 10.7812L25.105 10.9446L25.1304 11.1079L25.1012 11.3798L25.0719 11.6516H23.6723ZM31.9911 15.5783L32.2969 15.5817L32.6442 15.5406C32.8356 15.5177 33.0897 15.48 33.2095 15.4568C33.3294 15.4336 33.5234 15.3875 33.6405 15.3544C33.7577 15.3209 33.8638 15.2851 33.8764 15.2744C33.8886 15.2638 33.9216 15.1374 33.9498 14.9934C33.978 14.8495 34.0133 14.6565 34.0285 14.5643C34.0438 14.4726 34.0517 14.3922 34.046 14.3861C34.0403 14.38 34.0198 14.3881 34.0004 14.4037C33.981 14.4189 33.8444 14.4764 33.6972 14.5312L33.4294 14.631L33.0482 14.7052L32.6671 14.7791L32.3426 14.768L32.0185 14.757L31.8344 14.693L31.6502 14.6291L31.508 14.5042L31.3657 14.3793L31.2714 14.2072L31.177 14.0347L31.1321 13.8044L31.0872 13.5736V13.2747L31.0876 12.9755L31.1424 12.6134L31.1968 12.2509L31.2546 12.056C31.2866 11.9486 31.3223 11.823 31.3345 11.7769C31.3467 11.7312 31.3977 11.5995 31.4479 11.4845C31.4981 11.3695 31.5875 11.1917 31.6468 11.0896L31.7545 10.9035L31.8865 10.7664L32.0189 10.6289L32.1588 10.5421L32.2988 10.4549L32.4784 10.3993C32.5773 10.3689 32.7523 10.3293 32.8668 10.3114L33.0752 10.2786L33.3811 10.2942L33.6869 10.3095L34.0487 10.3822L34.4101 10.4546L34.5569 10.5098C34.638 10.5398 34.7076 10.5646 34.7121 10.5646C34.7163 10.5646 34.7357 10.461 34.7551 10.3346C34.7745 10.2082 34.8088 9.99993 34.8316 9.872C34.8544 9.74445 34.8677 9.63404 34.8609 9.62757C34.8544 9.62072 34.7456 9.60358 34.6193 9.58911C34.4934 9.57464 34.1507 9.54912 33.8581 9.53199L33.3256 9.50155L32.9501 9.53048L32.575 9.55941L32.2969 9.61767L32.0189 9.6763L31.8397 9.74827C31.7412 9.78787 31.597 9.85905 31.519 9.90665C31.4414 9.95424 31.3421 10.0182 31.2991 10.0491C31.2558 10.0795 31.1245 10.1991 31.0074 10.3148L30.7943 10.525L30.6756 10.6994C30.6102 10.7953 30.4968 10.9956 30.4242 11.1445L30.2918 11.4148L30.1902 11.7072C30.1343 11.8683 30.0563 12.1317 30.0168 12.2928L29.9453 12.5852L29.919 12.8502L29.8931 13.1148V13.4636L29.8935 13.812L29.9198 14.0145L29.946 14.2171L30.0293 14.4257L30.1126 14.6344L30.2089 14.7848L30.3051 14.9356L30.458 15.0867L30.611 15.2375L30.7726 15.3232L30.9347 15.4088L31.1473 15.4682C31.2641 15.5006 31.433 15.5379 31.5224 15.5512C31.6122 15.5642 31.8229 15.5763 31.9915 15.5783H31.9911ZM36.5647 15.568L36.9402 15.5573L37.1764 15.4968L37.413 15.4359L37.5659 15.3635C37.65 15.3235 37.7877 15.2451 37.8718 15.1888C37.9559 15.1324 38.086 15.0254 38.1609 14.9508C38.2362 14.8762 38.3473 14.749 38.4082 14.6683C38.469 14.5872 38.5227 14.5247 38.5272 14.5293C38.5318 14.5339 38.5177 14.6626 38.496 14.8156C38.4744 14.9687 38.4565 15.1724 38.4561 15.2683L38.4557 15.4423H38.9659H39.4764L39.492 15.0452L39.5075 14.6481L39.5802 14.1322C39.6205 13.8489 39.6852 13.4286 39.724 13.1986C39.7632 12.9686 39.8309 12.5799 39.8746 12.3347C39.9188 12.0891 39.988 11.7068 40.0291 11.4845L40.104 11.0801L40.1063 10.731L40.109 10.3818L40.0302 10.2208L39.9515 10.0593L39.8446 9.95654L39.7377 9.85373L39.5623 9.76463L39.3873 9.67554L39.126 9.61728L38.8647 9.55904L38.5048 9.53162L38.1449 9.5042L37.6816 9.53315C37.4267 9.54876 37.068 9.57996 36.8846 9.60243L36.551 9.64279L36.3235 9.64393L36.0961 9.6447L36.063 9.805C36.0447 9.89295 35.9941 10.1027 35.9507 10.2703C35.907 10.4382 35.8754 10.5794 35.8804 10.5844C35.8853 10.5893 36.007 10.5619 36.1505 10.5231C36.2943 10.4842 36.5997 10.4207 36.8291 10.3814L37.246 10.3102L37.6215 10.2946L37.9969 10.279L38.2385 10.3217L38.4804 10.3639L38.6417 10.4439L38.8034 10.5239L38.8936 10.6586L38.9841 10.7938L38.9826 11.0066L38.9814 11.2195L38.9335 11.4532L38.8856 11.6866L37.8851 11.6904L36.8846 11.6939L36.5571 11.7841C36.3772 11.8336 36.1775 11.8991 36.1139 11.9299C36.0504 11.9608 35.9869 11.9859 35.9724 11.9859C35.9584 11.9859 35.8511 12.0457 35.7343 12.1184L35.522 12.2509L35.355 12.4181C35.263 12.5102 35.1454 12.648 35.0937 12.7246C35.0423 12.8015 34.9583 12.9614 34.9073 13.0806L34.8148 13.2972L34.7722 13.5405L34.73 13.7838V14.0393V14.2948L34.7703 14.5072L34.811 14.7201L34.8864 14.8587C34.9278 14.9348 35.0035 15.0467 35.0553 15.1069L35.1488 15.2166L35.3151 15.3178L35.4813 15.4191L35.6719 15.4732C35.7765 15.5029 35.9359 15.5387 36.0261 15.5531L36.1896 15.579L36.5651 15.568H36.5647ZM36.9124 14.7886L36.6899 14.8004L36.5427 14.7627C36.4616 14.7421 36.3388 14.6961 36.2695 14.6603L36.1436 14.5952L36.0748 14.5133C36.0371 14.4684 35.9793 14.38 35.9466 14.3168L35.8868 14.2023L35.875 13.9342L35.8636 13.6662L35.9108 13.5036C35.9367 13.4141 35.9975 13.2591 36.0458 13.159L36.1337 12.9766L36.3022 12.8091L36.4711 12.6412L36.6499 12.5547L36.8291 12.4683L37.0513 12.4154L37.2738 12.3625H37.9692H38.6642L38.7083 12.3808L38.7521 12.399L38.7152 12.6176C38.6946 12.7379 38.6463 12.9553 38.6071 13.1011C38.5683 13.2466 38.4995 13.4609 38.4542 13.5767C38.4093 13.6928 38.372 13.7956 38.372 13.8047C38.372 13.8143 38.3264 13.8988 38.2708 13.9928L38.1693 14.1634L38.0023 14.329C37.9106 14.42 37.8254 14.4946 37.8132 14.4946C37.801 14.4946 37.7447 14.5263 37.6884 14.5643L37.5857 14.634L37.3601 14.7056L37.1349 14.7772L36.9124 14.7886ZM45.9631 15.5783L46.2274 15.5813L46.4777 15.5406C46.6155 15.5185 46.7904 15.4823 46.8669 15.4606C46.9434 15.4389 47.0811 15.3825 47.1727 15.3353L47.3397 15.2497L47.4832 15.1233L47.6266 14.9965L47.778 14.7943C47.8609 14.6831 47.9362 14.5735 47.945 14.5506L47.9613 14.5087L47.9473 14.6481C47.9397 14.7246 47.9221 14.8503 47.9088 14.9268C47.8951 15.0033 47.8761 15.1507 47.8658 15.2543L47.8476 15.4423H48.3931H48.9386V15.2543V15.0662L49.0215 14.3553C49.0672 13.9643 49.1349 13.4438 49.1718 13.1986C49.2087 12.9534 49.2657 12.602 49.2985 12.4181C49.3312 12.2342 49.389 11.9018 49.427 11.6794C49.4651 11.4571 49.5339 11.0683 49.58 10.8155C49.626 10.5623 49.6998 10.161 49.7435 9.9234C49.7877 9.68582 49.8561 9.31574 49.8957 9.101C49.9353 8.88664 50.006 8.51006 50.0532 8.26486C50.1004 8.01966 50.1688 7.6747 50.2061 7.49842C50.243 7.32213 50.2731 7.16832 50.2731 7.1569V7.13596H49.6781H49.0828L49.0653 7.31035C49.0558 7.40591 49.0101 7.72268 48.9641 8.01395C48.9181 8.30522 48.8431 8.76937 48.7975 9.04541C48.7518 9.32145 48.7077 9.5891 48.6997 9.64012L48.6849 9.73303L48.6377 9.71286C48.6118 9.70182 48.4718 9.66298 48.3265 9.62643L48.0625 9.55978L47.7011 9.53162L47.3397 9.50345L47.0339 9.53199L46.7277 9.56055L46.45 9.63099L46.1719 9.70142L45.9075 9.83089L45.6435 9.95996L45.4487 10.1043L45.254 10.249L45.0862 10.4294C44.9938 10.5288 44.8599 10.6933 44.7891 10.7946L44.6605 10.9792L44.5095 11.2945C44.4262 11.4681 44.325 11.6977 44.2847 11.8051C44.244 11.9121 44.1725 12.15 44.1257 12.3335L44.0409 12.6671L43.9986 13.1L43.9568 13.5333L43.9884 13.8816L44.0199 14.23L44.0572 14.3553C44.0774 14.4242 44.1207 14.5472 44.1531 14.6287L44.2117 14.776L44.3186 14.9215L44.4258 15.0665L44.5479 15.1671L44.6701 15.2676L44.837 15.3506C44.9287 15.3963 45.0828 15.4553 45.179 15.4816C45.2757 15.5082 45.432 15.5398 45.5267 15.5524C45.6214 15.5645 45.8177 15.5763 45.9631 15.5783ZM46.4374 14.7871L46.2274 14.7985L46.0855 14.773C46.0076 14.7589 45.8832 14.7212 45.8086 14.6892L45.6732 14.631L45.5591 14.5373L45.4453 14.4436L45.3605 14.2811L45.2757 14.1185L45.2372 13.9372L45.1984 13.756L45.2019 13.3935L45.2053 13.0314L45.2498 12.7108L45.2947 12.3903L45.3643 12.1671C45.4027 12.0445 45.4343 11.9288 45.4347 11.9101C45.4347 11.8915 45.4727 11.791 45.5187 11.687C45.5648 11.5835 45.6416 11.4232 45.6895 11.331C45.7375 11.2393 45.8269 11.0957 45.8885 11.0123C45.9501 10.929 46.0597 10.8037 46.1323 10.7336C46.205 10.6636 46.3203 10.5718 46.3887 10.5296L46.5131 10.4526L46.7319 10.3769L46.9502 10.3011L47.409 10.3007H47.8681L48.1321 10.3742C48.2775 10.4146 48.4315 10.4614 48.4749 10.4785L48.5536 10.509L48.538 10.5855C48.5297 10.6278 48.4966 10.8125 48.4646 10.9967C48.4327 11.1806 48.3699 11.5317 48.325 11.7769C48.2797 12.0225 48.2109 12.3922 48.1713 12.5993C48.1318 12.8064 48.0747 13.0695 48.0443 13.1845C48.0138 13.2995 47.9708 13.459 47.9488 13.5386C47.9267 13.6182 47.8742 13.7564 47.832 13.8451C47.7901 13.9342 47.7164 14.0633 47.6684 14.1322C47.6205 14.2015 47.5395 14.297 47.4881 14.3446C47.4371 14.3926 47.3264 14.4775 47.2424 14.5335L47.0894 14.6355L46.8684 14.7056L46.6474 14.776L46.4374 14.7871ZM5.514 15.4423H6.1896L6.23791 15.1427C6.26454 14.9778 6.31666 14.6614 6.35356 14.4391C6.39046 14.2167 6.45931 13.8028 6.50648 13.5192C6.55365 13.2355 6.62441 12.8152 6.66359 12.5852C6.70277 12.3552 6.76516 11.9989 6.80206 11.7925C6.83896 11.5865 6.87624 11.411 6.88499 11.4026L6.90058 11.387H8.71702H10.5338L10.554 11.4072L10.5742 11.4274L10.5426 11.588C10.5255 11.6767 10.4741 11.9498 10.4289 12.1953C10.3836 12.4405 10.3071 12.8544 10.2596 13.1148C10.2116 13.3756 10.1424 13.7457 10.1059 13.9372C10.0694 14.1287 9.99519 14.5304 9.94117 14.8293C9.88716 15.1282 9.84303 15.3883 9.84303 15.4077L9.84341 15.4423H10.5217H11.1999L11.23 15.2683C11.2467 15.1724 11.2734 14.9999 11.2893 14.8849C11.3049 14.7699 11.3437 14.5255 11.3745 14.3416C11.4057 14.1573 11.4678 13.7937 11.5126 13.5333C11.5571 13.2725 11.6325 12.8274 11.6793 12.5437C11.726 12.2601 11.7953 11.8462 11.8337 11.6238C11.8717 11.4015 11.9395 11.0253 11.9843 10.7877C12.0292 10.5497 12.1038 10.1484 12.1502 9.89561C12.197 9.64279 12.2666 9.26015 12.305 9.04541C12.3438 8.83067 12.4142 8.44191 12.4614 8.18148C12.5089 7.92067 12.569 7.61645 12.5945 7.50527L12.6417 7.30349H11.9547H11.2677L11.249 7.4356C11.2387 7.50871 11.2056 7.71241 11.1752 7.88869C11.1452 8.06498 11.09 8.37872 11.0531 8.58547C11.0158 8.79259 10.9481 9.18742 10.9025 9.46346C10.8568 9.7395 10.7986 10.1046 10.7731 10.2752L10.7267 10.5852L9.71826 10.6057L8.71018 10.6263L7.86568 10.6061C7.4012 10.5951 7.01851 10.584 7.01547 10.5813C7.01204 10.5787 7.02802 10.4702 7.05046 10.3403C7.07291 10.2109 7.11551 9.98548 7.1448 9.83965C7.17447 9.6942 7.23039 9.40558 7.26919 9.19884C7.308 8.99171 7.35212 8.73471 7.36696 8.62734C7.38218 8.51997 7.41337 8.34141 7.43657 8.23024C7.46016 8.11906 7.50429 7.8849 7.5351 7.70975C7.56591 7.53499 7.59863 7.37163 7.60776 7.34764L7.62488 7.30349H6.94357H6.26226L6.21851 7.54717C6.19455 7.6812 6.16259 7.87271 6.14738 7.97247C6.13216 8.07185 6.08157 8.39166 6.03478 8.68293C5.98761 8.9742 5.91837 9.40711 5.88071 9.6447C5.84305 9.88228 5.7742 10.3152 5.72817 10.6065C5.68176 10.8977 5.6053 11.3493 5.55851 11.6097C5.51134 11.8705 5.44324 12.2406 5.40711 12.4321C5.37097 12.6237 5.30211 12.9873 5.2538 13.2405C5.20587 13.4933 5.13549 13.8508 5.09783 14.0347C5.06017 14.2186 5.01871 14.4318 5.0054 14.5087C4.99246 14.5853 4.94909 14.8065 4.90991 14.9999C4.87035 15.1937 4.83839 15.3723 4.83839 15.397V15.4423H5.514ZM12.9932 15.4423H13.5912L13.6079 15.3982C13.6174 15.3742 13.625 15.3106 13.625 15.2569C13.625 15.2036 13.6627 14.9253 13.7083 14.639C13.7544 14.3526 13.8305 13.8862 13.8772 13.6029C13.924 13.3193 13.9933 12.9054 14.0309 12.6831C14.069 12.4607 14.1359 12.0906 14.1801 11.8606C14.2246 11.6307 14.2923 11.2732 14.3311 11.0664C14.3699 10.8593 14.4463 10.4656 14.5007 10.1915C14.5551 9.91695 14.6065 9.68164 14.6149 9.66794L14.6301 9.64356L14.0252 9.65118L13.4204 9.65878L13.3698 10.0209C13.342 10.2204 13.2815 10.6152 13.2351 10.8989C13.1891 11.1825 13.1187 11.6154 13.0795 11.8606C13.0403 12.1058 12.9715 12.5011 12.927 12.7386C12.8825 12.9762 12.8144 13.3402 12.7756 13.547C12.7368 13.7541 12.6672 14.1177 12.6208 14.3553C12.5744 14.5929 12.5123 14.9066 12.4827 15.0521C12.453 15.1979 12.4211 15.3452 12.4119 15.3799L12.3948 15.4423H12.9932ZM26.9815 15.4423H27.5753L27.5928 15.1906C27.6027 15.0521 27.6366 14.773 27.6678 14.5704C27.699 14.3679 27.7629 13.9639 27.81 13.6726C27.8568 13.3813 27.9439 12.8963 28.0037 12.5951C28.0634 12.2939 28.1311 11.9943 28.1539 11.9296C28.1767 11.8648 28.1954 11.7948 28.1954 11.7738C28.1954 11.7525 28.2399 11.6383 28.2943 11.5195C28.3491 11.4003 28.4506 11.2183 28.5203 11.1148L28.6469 10.9263L28.8166 10.769L28.9862 10.6114L29.1955 10.5113L29.4047 10.4111L29.7246 10.413L30.0442 10.4146L30.2017 10.4618C30.288 10.4877 30.3664 10.5086 30.3755 10.5086C30.3846 10.5086 30.3919 10.4793 30.3919 10.4427C30.3919 10.4066 30.423 10.2231 30.4615 10.035C30.4995 9.84688 30.5311 9.68468 30.5311 9.67516C30.5311 9.66527 30.4402 9.62985 30.3295 9.59597C30.2184 9.56208 30.0651 9.52667 29.9886 9.51753L29.8498 9.50001L29.6691 9.53238C29.5694 9.5499 29.4218 9.58873 29.3404 9.61881C29.2594 9.64851 29.1251 9.71666 29.0422 9.76958C28.9596 9.82251 28.831 9.92608 28.7565 9.99918C28.6819 10.0727 28.5564 10.2204 28.4776 10.3278C28.3993 10.4348 28.3167 10.5478 28.295 10.5783L28.2551 10.6343L28.2791 10.5227C28.2924 10.4614 28.3297 10.2608 28.3616 10.0768C28.3936 9.89295 28.4263 9.72046 28.4343 9.69343L28.4491 9.6447H27.9192H27.3889V9.71172C27.3889 9.74865 27.3577 9.97138 27.3193 10.2067C27.2813 10.442 27.2181 10.8349 27.1793 11.0801C27.1405 11.3253 27.0713 11.7518 27.026 12.0278C26.9807 12.3038 26.9115 12.6991 26.8727 12.9058C26.8339 13.1129 26.7651 13.4765 26.7194 13.7141C26.6741 13.9517 26.5984 14.3408 26.5516 14.5784C26.5049 14.816 26.4489 15.0966 26.4272 15.2021C26.4056 15.3072 26.3877 15.4046 26.3877 15.418V15.4423H26.9815ZM41.0741 15.4423H41.6812V15.2561V15.07L41.7512 14.6081C41.7896 14.3542 41.8531 13.9517 41.8919 13.7141C41.9311 13.4765 41.9798 13.1758 42.0004 13.0452C42.0209 12.9149 42.0753 12.6328 42.1209 12.4181C42.167 12.2037 42.224 11.9714 42.248 11.9025C42.2723 11.8336 42.2921 11.7613 42.2925 11.7415C42.2929 11.7221 42.3442 11.5968 42.4074 11.4631L42.5219 11.2202L42.6733 11.0192L42.8243 10.8178L42.9898 10.6929C43.0807 10.6244 43.2272 10.5334 43.315 10.4907L43.4744 10.4134L43.8221 10.4157L44.1698 10.418L44.3068 10.4622L44.4433 10.5063L44.4665 10.4919L44.4894 10.4778L44.4909 10.3887C44.4913 10.3399 44.5209 10.158 44.5567 9.98433L44.6217 9.66868L44.5487 9.64012C44.5084 9.62413 44.4129 9.59139 44.3364 9.56741L44.1976 9.52362L43.9473 9.524L43.697 9.52476L43.4931 9.59673L43.2892 9.66868L43.1359 9.76122L42.9829 9.85373L42.784 10.0628L42.5847 10.2718L42.4778 10.434C42.4188 10.5231 42.3671 10.5924 42.3625 10.5874C42.3583 10.5825 42.3903 10.3967 42.4336 10.1743C42.4774 9.95196 42.5135 9.74178 42.5143 9.70751L42.5154 9.6447H42.0007H41.4864V9.66259C41.4864 9.67211 41.4609 9.85107 41.4294 10.0597C41.3982 10.2684 41.3354 10.6712 41.2898 10.9548C41.2441 11.2385 41.1692 11.6962 41.1235 11.9722C41.0775 12.2482 41.0086 12.6431 40.9698 12.8502C40.9314 13.0573 40.8629 13.4209 40.8177 13.6585C40.7724 13.8961 40.6982 14.2788 40.6526 14.5087C40.6069 14.7387 40.5464 15.0429 40.5183 15.1846L40.4669 15.4423H41.0741ZM14.169 8.64066L14.3379 8.64143L14.4722 8.59537L14.6065 8.54968L14.7252 8.42898L14.8439 8.3079L14.9066 8.14723L14.969 7.98616L14.9713 7.74935L14.9736 7.51252L14.918 7.41999L14.8621 7.32747L14.7655 7.26731L14.6685 7.20716H14.4597H14.2504L14.1082 7.27112L13.9659 7.3347L13.8833 7.4238L13.8008 7.51252L13.7357 7.66558L13.6711 7.81902L13.6585 8.05776L13.6463 8.29647L13.7068 8.41527L13.7673 8.53406L13.8837 8.58698L14.0001 8.63992L14.169 8.64066Z"
        fill="#F3F3F3"
      />
    </svg>
  )
}

function MiniLogo({ width = 27, height = 14, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 27 14" fill={fill} {...props}>
      <path
        d="M16.353 7.13397L12.9467 1.8125H15.9696L19.2499 7.13397L15.7807 12.4012H12.7578L16.353 7.13397Z"
        fill="white"
      />
      <path
        d="M22.147 7.07697L25.5533 12.3984L22.5304 12.3984L19.2501 7.07697L22.7193 1.80976L25.7422 1.80976L22.147 7.07697Z"
        fill="white"
      />
      <path
        d="M12.1216 9.1903C11.9424 9.60388 11.7149 10.0175 11.4392 10.431C11.1772 10.8446 10.8395 11.2168 10.4259 11.5477C10.0261 11.8786 9.54353 12.1474 8.97828 12.3542C8.41303 12.561 7.75817 12.6644 7.0137 12.6644C5.93835 12.6644 5.04912 12.4783 4.346 12.106C3.64289 11.72 3.07764 11.2444 2.65026 10.6792C2.22287 10.1002 1.91957 9.47291 1.74035 8.7974C1.57491 8.12188 1.49219 7.49462 1.49219 6.9156C1.49219 6.33659 1.57491 5.70932 1.74035 5.03381C1.91957 4.35829 2.22287 3.73792 2.65026 3.17269C3.07764 2.60746 3.64289 2.13874 4.346 1.76651C5.04912 1.3805 5.93835 1.1875 7.0137 1.1875C7.79953 1.1875 8.47507 1.2909 9.04032 1.49769C9.61935 1.70448 10.1088 1.9733 10.5086 2.30417C10.9084 2.63503 11.2393 3.02104 11.5012 3.4622C11.7632 3.88956 11.9769 4.33072 12.1423 4.78566L9.66071 5.36467C9.55042 5.04759 9.42634 4.76498 9.28848 4.51683C9.15061 4.25489 8.97828 4.03432 8.77148 3.8551C8.56468 3.66209 8.31653 3.51734 8.02701 3.42084C7.75128 3.31055 7.41351 3.25541 7.0137 3.25541C6.53117 3.25541 6.10379 3.35191 5.73155 3.54491C5.3731 3.72413 5.0698 3.97917 4.82164 4.31004C4.57348 4.6409 4.38736 5.02691 4.26328 5.46807C4.1392 5.90922 4.07716 6.39173 4.07716 6.9156C4.07716 7.43947 4.13231 7.92888 4.2426 8.38382C4.36668 8.82497 4.5528 9.21098 4.80096 9.54184C5.04912 9.85892 5.35242 10.114 5.71087 10.307C6.08311 10.4862 6.51738 10.5758 7.0137 10.5758C7.38593 10.5758 7.70992 10.5207 7.98565 10.4104C8.27517 10.3001 8.52332 10.1553 8.73012 9.9761C8.95071 9.7831 9.13683 9.56252 9.28848 9.31437C9.44013 9.06622 9.5711 8.81118 9.68139 8.54925L12.1216 9.1903Z"
        fill="white"
      />
    </svg>
  )
}

function Security({ width = 32, height = 33, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 32 33" fill={fill} {...props}>
      <path
        d="M27.6923 4.27103C20.6923 4.27103 17.4615 2.11719 17.4615 2.11719H15.3077C15.3077 2.11719 12.0769 4.27103 5.07692 4.27103L4 5.34796V16.1172C4 26.348 16.3846 30.1172 16.3846 30.1172C16.3846 30.1172 28.7692 26.348 28.7692 16.1172V5.34796L27.6923 4.27103ZM15.5985 20.4249L9.99308 15.4441L11.4254 13.8341L15.5123 17.4633L22.0169 10.3287L23.8531 12.1703L15.5985 20.4249Z"
        fill="#3A9120"
      />
    </svg>
  )
}

function Clickmax({ width = 168, height = 40, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 168 40" fill={fill} {...props}>
      <path
        d="M135.543 21.4628L129.966 12.75H134.915L140.286 21.4628L134.606 30.0868H129.656L135.543 21.4628Z"
        fill="#1D0092"
      />
      <path
        d="M145.028 21.3809L150.605 30.0937L145.655 30.0937L140.285 21.3809L145.965 12.757L150.914 12.757L145.028 21.3809Z"
        fill="#1D0092"
      />
      <path
        d="M124.463 30.0462C123.854 30.0462 123.357 29.8205 122.973 29.369C122.612 28.895 122.431 28.3533 122.431 27.7439V27.5069C122.07 28.1163 121.619 28.6355 121.077 29.0643C120.558 29.4932 119.994 29.8431 119.384 30.1139C118.775 30.4074 118.143 30.6218 117.488 30.7572C116.856 30.8926 116.224 30.9491 115.592 30.9265C114.689 30.9265 113.888 30.7685 113.188 30.4525C112.488 30.1591 111.89 29.7641 111.393 29.2675C110.919 28.7709 110.558 28.2066 110.31 27.5746C110.062 26.92 109.938 26.2541 109.938 25.577C109.938 24.8321 110.084 24.1098 110.378 23.4101C110.694 22.6878 111.168 22.0445 111.8 21.4802C112.454 20.9159 113.278 20.4645 114.271 20.1259C115.265 19.7873 116.45 19.6293 117.827 19.6519L122.431 19.6857V18.433C122.431 17.2367 122.104 16.3564 121.45 15.7921C120.818 15.2052 119.892 14.9118 118.673 14.9118C117.477 14.9118 116.563 15.1714 115.931 15.6905C115.321 16.2097 115.016 16.9771 115.016 17.9929H110.953C110.953 16.9094 111.156 15.9727 111.563 15.1827C111.992 14.3701 112.556 13.7155 113.256 13.2189C113.978 12.6998 114.813 12.316 115.761 12.0677C116.709 11.8195 117.725 11.6953 118.809 11.6953C119.892 11.6953 120.919 11.8195 121.89 12.0677C122.86 12.316 123.696 12.711 124.395 13.2528C125.118 13.7945 125.682 14.4829 126.088 15.3181C126.517 16.1532 126.732 17.1464 126.732 18.2976V26.7281C126.732 27.0893 126.833 27.3827 127.036 27.6084C127.239 27.8342 127.522 27.947 127.883 27.947H128.086V30.0462H124.463ZM116.777 27.3714C117.319 27.3714 117.917 27.2812 118.572 27.1006C119.226 26.92 119.836 26.6604 120.4 26.3219C120.987 25.9607 121.472 25.5318 121.856 25.0353C122.24 24.5161 122.431 23.9405 122.431 23.3085V22.6652L117.962 22.5975C117.307 22.5975 116.743 22.6765 116.269 22.8345C115.795 22.9699 115.4 23.1618 115.084 23.4101C114.768 23.6584 114.531 23.9405 114.373 24.2565C114.238 24.5725 114.17 24.8885 114.17 25.2045C114.17 25.7688 114.384 26.2767 114.813 26.7281C115.265 27.157 115.919 27.3714 116.777 27.3714Z"
        fill="#1D0092"
      />
      <path
        d="M80.9876 15.4223C81.8002 14.0228 82.6805 13.0184 83.6286 12.409C84.5992 11.7769 85.7278 11.4609 87.0145 11.4609C88.572 11.4609 89.8699 11.7995 90.9083 12.4767C91.9692 13.1313 92.7818 14.0454 93.3461 15.2191C93.9781 14.1583 94.802 13.2893 95.8178 12.6121C96.8336 11.9349 97.9284 11.5851 99.1021 11.5625C101.924 11.5174 103.967 12.2735 105.231 13.831C106.517 15.3659 107.161 17.6456 107.161 20.6702V30.0488H102.86V20.6702C102.86 19.8577 102.793 19.1241 102.657 18.4695C102.522 17.7923 102.285 17.2168 101.946 16.7427C101.608 16.2462 101.168 15.8624 100.626 15.5916C100.084 15.3207 99.4069 15.1853 98.5942 15.1853C97.7139 15.1853 97.0029 15.3207 96.4611 15.5916C95.9194 15.8624 95.4905 16.2462 95.1745 16.7427C94.8585 17.2168 94.644 17.781 94.5312 18.4356C94.4183 19.0676 94.3619 19.7561 94.3619 20.501V30.0488H90.0618V20.4671C90.0618 19.6319 89.9828 18.8758 89.8248 18.1986C89.6893 17.5215 89.4523 16.9459 89.1137 16.4719C88.7752 15.9753 88.3124 15.5916 87.7255 15.3207C87.1386 15.0499 86.405 14.9144 85.5247 14.9144C84.8475 14.9144 84.2268 15.0724 83.6624 15.3884C83.0981 15.7044 82.6128 16.122 82.2065 16.6412C81.8228 17.1603 81.518 17.7585 81.2923 18.4356C81.0892 19.1128 80.9876 19.8125 80.9876 20.5348V30.0488L76.6875 30.015V12.4428H80.9876V15.4223Z"
        fill="#1D0092"
      />
      <path
        d="M57.2812 5.90625H61.5813V19.7541L69.0642 12.5085L74.3123 12.4746L67.2019 19.4155L74.143 30.013H68.9287L63.9853 22.5643L61.5813 24.8666V30.013H57.2812V5.90625Z"
        fill="#1D0092"
      />
      <path
        d="M54.0832 24.8373C53.7897 25.5145 53.4173 26.1916 52.9658 26.8688C52.537 27.5459 51.9839 28.1554 51.3068 28.6971C50.6522 29.2388 49.8621 29.679 48.9366 30.0176C48.0111 30.3561 46.939 30.5254 45.72 30.5254C43.9594 30.5254 42.5034 30.2207 41.3522 29.6113C40.201 28.9792 39.2755 28.2005 38.5758 27.2751C37.876 26.3271 37.3794 25.3 37.086 24.194C36.8151 23.088 36.6797 22.061 36.6797 21.113C36.6797 20.165 36.8151 19.1379 37.086 18.0319C37.3794 16.9259 37.876 15.9102 38.5758 14.9847C39.2755 14.0593 40.201 13.2918 41.3522 12.6824C42.5034 12.0504 43.9594 11.7344 45.72 11.7344C47.0067 11.7344 48.1127 11.9037 49.0382 12.2422C49.9863 12.5808 50.7876 13.021 51.4422 13.5627C52.0968 14.1044 52.6385 14.7364 53.0674 15.4587C53.4963 16.1585 53.8462 16.8808 54.1171 17.6256L50.054 18.5736C49.8734 18.0545 49.6702 17.5918 49.4445 17.1855C49.2188 16.7566 48.9366 16.3955 48.598 16.102C48.2595 15.786 47.8531 15.549 47.3791 15.391C46.9277 15.2104 46.3746 15.1201 45.72 15.1201C44.93 15.1201 44.2302 15.2782 43.6208 15.5942C43.0339 15.8876 42.5373 16.3052 42.131 16.8469C41.7247 17.3886 41.4199 18.0206 41.2168 18.7429C41.0136 19.4652 40.9121 20.2552 40.9121 21.113C40.9121 21.9707 41.0023 22.772 41.1829 23.5169C41.3861 24.2392 41.6908 24.8712 42.0971 25.4129C42.5034 25.9321 43 26.3496 43.5869 26.6656C44.1964 26.9591 44.9074 27.1058 45.72 27.1058C46.3295 27.1058 46.8599 27.0155 47.3114 26.8349C47.7854 26.6543 48.1917 26.4173 48.5303 26.1239C48.8915 25.8079 49.1962 25.4468 49.4445 25.0405C49.6928 24.6342 49.9073 24.2166 50.0878 23.7877L54.0832 24.8373Z"
        fill="#1D0092"
      />
      <path
        d="M29.3125 8.10438C29.3125 7.94638 29.3464 7.75452 29.4141 7.5288C29.4818 7.28051 29.6059 7.05479 29.7865 6.85165C29.9671 6.62593 30.2154 6.43407 30.5314 6.27607C30.8474 6.11806 31.2537 6.03906 31.7503 6.03906C32.2244 6.03906 32.6194 6.11806 32.9354 6.27607C33.2514 6.4115 33.4997 6.59207 33.6803 6.81779C33.8835 7.02093 34.0189 7.24665 34.0866 7.49494C34.1543 7.72066 34.1882 7.92381 34.1882 8.10438C34.1882 8.28496 34.1543 8.49939 34.0866 8.74768C34.0189 8.9734 33.8835 9.19912 33.6803 9.42483C33.4997 9.62798 33.2514 9.80856 32.9354 9.96656C32.6194 10.102 32.2244 10.1697 31.7503 10.1697C31.2537 10.1697 30.8474 10.0907 30.5314 9.9327C30.2154 9.7747 29.9671 9.59412 29.7865 9.39098C29.6059 9.16526 29.4818 8.93954 29.4141 8.71382C29.3464 8.46553 29.3125 8.26239 29.3125 8.10438ZM29.6172 12.235H33.9173V29.9765H29.6172V12.235Z"
        fill="#1D0092"
      />
      <path d="M22.2734 4.17969H26.5735V30.0131H22.2734V4.17969Z" fill="#1D0092" />
      <path
        d="M19.4816 24.8373C19.1882 25.5145 18.8157 26.1916 18.3643 26.8688C17.9354 27.5459 17.3824 28.1554 16.7052 28.6971C16.0506 29.2388 15.2605 29.679 14.3351 30.0176C13.4096 30.3561 12.3374 30.5254 11.1185 30.5254C9.3578 30.5254 7.90187 30.2207 6.75066 29.6113C5.59946 28.9792 4.67398 28.2005 3.97423 27.2751C3.27447 26.3271 2.77788 25.3 2.48443 24.194C2.21356 23.088 2.07812 22.061 2.07812 21.113C2.07812 20.165 2.21356 19.1379 2.48443 18.0319C2.77788 16.9259 3.27447 15.9102 3.97423 14.9847C4.67398 14.0593 5.59946 13.2918 6.75066 12.6824C7.90187 12.0504 9.3578 11.7344 11.1185 11.7344C12.4051 11.7344 13.5112 11.9037 14.4366 12.2422C15.3847 12.5808 16.186 13.021 16.8406 13.5627C17.4952 14.1044 18.037 14.7364 18.4659 15.4587C18.8947 16.1585 19.2446 16.8808 19.5155 17.6256L15.4524 18.5736C15.2718 18.0545 15.0687 17.5918 14.843 17.1855C14.6172 16.7566 14.3351 16.3955 13.9965 16.102C13.6579 15.786 13.2516 15.549 12.7776 15.391C12.3261 15.2104 11.7731 15.1201 11.1185 15.1201C10.3284 15.1201 9.62867 15.2782 9.01921 15.5942C8.43232 15.8876 7.93572 16.3052 7.52942 16.8469C7.12311 17.3886 6.81838 18.0206 6.61523 18.7429C6.41207 19.4652 6.31049 20.2552 6.31049 21.113C6.31049 21.9707 6.40079 22.772 6.58137 23.5169C6.78452 24.2392 7.08925 24.8712 7.49556 25.4129C7.90187 25.9321 8.39846 26.3496 8.98535 26.6656C9.59481 26.9591 10.3059 27.1058 11.1185 27.1058C11.7279 27.1058 12.2584 27.0155 12.7098 26.8349C13.1839 26.6543 13.5902 26.4173 13.9288 26.1239C14.2899 25.8079 14.5947 25.4468 14.843 25.0405C15.0913 24.6342 15.3057 24.2166 15.4863 23.7877L19.4816 24.8373Z"
        fill="#1D0092"
      />
    </svg>
  )
}

function UploadIcon({ width = 25, height = 25, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 25 25" fill={fill} {...props}>
      <path d="M12.5 19V12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M10.332 14L12.499 11.833L14.666 14"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5014 19H19.0614C20.9894 19 22.5614 17.428 22.5614 15.5C22.5614 13.572 20.9894 12 19.0614 12H18.6264V11C18.6264 7.69 15.9364 5 12.6264 5C9.64941 5 7.18141 7.178 6.71341 10.023C4.33641 10.144 2.44141 12.093 2.44141 14.5C2.44141 16.985 4.45641 19 6.94141 19H8.50141"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BottomLeft() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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

function BottomRight() {
  return (
    <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M20 6.875V18.875C20 19.98 19.105 20.875 18 20.875H6"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 16.925C12.028 16.925 12.05 16.903 12.05 16.875C12.05 16.847 12.028 16.825 12 16.825C11.972 16.825 11.95 16.847 11.95 16.875C11.95 16.903 11.972 16.925 12 16.925"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 8.925C12.028 8.925 12.05 8.903 12.05 8.875C12.05 8.847 12.028 8.825 12 8.825C11.972 8.825 11.95 8.847 11.95 8.875C11.95 8.903 11.972 8.925 12 8.925"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 12.925C12.028 12.925 12.05 12.903 12.05 12.875C12.05 12.847 12.028 12.825 12 12.825C11.972 12.825 11.95 12.847 11.95 12.875C11.95 12.903 11.972 12.925 12 12.925"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.95 12.875C7.95 12.903 7.972 12.925 8 12.925C8.028 12.925 8.05 12.903 8.05 12.875C8.05 12.847 8.028 12.825 8 12.825C7.972 12.825 7.95 12.847 7.95 12.875"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.95 12.875C15.95 12.903 15.972 12.925 16 12.925C16.028 12.925 16.05 12.903 16.05 12.875C16.05 12.847 16.028 12.825 16 12.825C15.972 12.825 15.95 12.847 15.95 12.875"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckOnboarding({ width = 27, height = 25, fill = 'none', stroke = '#1D0092', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 27 25" fill={fill} stroke={stroke} {...props}>
      <path
        d="M22.5155 7.0166L10.4373 17.7623L4.94727 12.8779"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckGreen({ width = 26, height = 26, fill = 'none', stroke = '#1D0092', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 26 26" fill={fill} {...props}>
      <circle cx="13" cy="13" r="13" />
      <path
        d="M17.4184 11.6133L11.8107 16.6023L9.26172 14.3346"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Unlink({ width = 24, height = 24, fill = 'none', stroke = '#1D0092', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M10 13.0004L10.9534 13.9538C11.7039 14.7043 12.7217 15.1259 13.7831 15.1259C14.8444 15.1259 15.8623 14.7043 16.6128 13.9538L19.645 10.9215C21.458 9.10839 21.458 6.16893 19.645 4.35579V4.35579C17.8319 2.54286 14.8924 2.54286 13.0793 4.35579L12.1919 5.24416"
        stroke="#1D0092"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.0008 9.99858L13.0474 9.04518C12.297 8.29468 11.2791 7.87305 10.2177 7.87305C9.15639 7.87305 8.13852 8.29468 7.38806 9.04518L4.35579 12.0774C2.54286 13.8906 2.54286 16.83 4.35579 18.6432V18.6432C6.16893 20.4561 9.10839 20.4561 10.9215 18.6432L11.8089 17.7548"
        stroke="#1D0092"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ArrowDown({
  width = 20,
  height = 11,
  fill = 'none',
  stroke = '#323232',
  strokeWidth = 1.5,
  ...props
}) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 11" fill={fill} {...props}>
      <path
        d="M19 1.39844L10 9.99874L1 1.39844"
        stroke="#323232"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ArrowDown2({ width = 27, height = 26, fill = 'none', stroke = '#1D0092', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 27 26" fill={fill} {...props}>
      <mask
        id="mask0_7021_14533"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="27"
        height="26"
      >
        <path
          d="M13.8936 20.5827L13.8936 5.41602"
          stroke="#323232"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.47689 15.166L13.8936 20.5827"
          stroke="#363940"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.3103 15.166L13.8936 20.5827"
          stroke="#323232"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_7021_14533)">
        <rect x="26.8936" width="26" height="26" transform="rotate(90 26.8936 0)" fill="#1D0092" />
        <rect x="26.8936" width="26" height="26" transform="rotate(90 26.8936 0)" fill="#1D0092" />
      </g>
    </svg>
  )
}

function AccountingCalculatorCircle({
  width = 34,
  height = 34,
  fill = 'none',
  stroke = '#FFF',
  ...props
}) {
  return (
    <svg width={width} height={height} viewBox="0 0 34 34" fill={fill} {...props}>
      <path
        d="M19.9387 21.0156V28.8569C19.9401 29.9201 22.0939 30.7825 24.7525 30.7825C27.4111 30.7825 29.565 29.9201 29.5664 28.8569V21.0156"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.9399 24.9375C19.9399 26.0007 22.0952 26.863 24.7538 26.863C27.4124 26.863 29.5676 26.0007 29.5676 24.9375"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.93408 15.6507H10.3097"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4365 15.6507H15.8121"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.93408 19.7776H10.3097"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4365 19.7776H15.8121"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.93408 15.6507H10.3097"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4365 15.6507H15.8121"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.93408 23.9065H10.3097"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4365 23.9065H15.8121"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.93408 23.9065H10.3097"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4365 23.9065H15.8121"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.441 11.5257H4.80737"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.812 28.0312H7.55852C6.0391 28.0312 4.80737 26.7995 4.80737 25.2801V7.39763C4.80737 5.87821 6.0391 4.64648 7.55852 4.64648H22.6898C24.2092 4.64648 25.441 5.87821 25.441 7.39763V15.6511"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.93408 15.6507H10.3097"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4365 15.6507H15.8121"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.9387 15.6507H21.3143"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.9401 21.0154C19.9401 22.0785 22.0953 22.9409 24.7539 22.9409C27.4125 22.9409 29.5664 22.0785 29.5664 21.0154C29.5664 19.9508 27.4098 19.0898 24.7525 19.0898C22.0953 19.0898 19.9401 19.9522 19.9387 21.0154"
        stroke="white"
        strokeWidth="2.0625"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PandaPlay({ width = 60, height = 60, fill = 'none', stroke = '#B3FF53', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 60 60" fill={fill} {...props}>
      <rect x="0.5" y="0.5" width="59" height="59" rx="29.5" stroke="#B3FF53" />
      <path
        d="M42.7893 27.9992C44.9797 29.3085 44.9797 32.6593 42.7893 33.9686L26.8029 43.5232C24.6546 44.8071 22 43.1576 22 40.5385V21.4294C22 18.8103 24.6546 17.1607 26.8029 18.4448L42.7893 27.9992Z"
        fill="white"
      />
    </svg>
  )
}

function Shopping({ width = 40, height = 40, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 40 40" fill={fill} {...props}>
      <g id="Group">
        <path
          id="Path"
          d="M8.32812 27.5C8.32812 28.8813 9.44788 30.001 10.8292 30.001C12.2105 30.001 13.3302 28.8813 13.3302 27.5"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          id="Path_2"
          d="M21.667 21.6641H26.6691V26.6661H23.3344"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          id="Path_3"
          d="M23.334 33.1931H35.0055"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          id="Path_4"
          d="M32.9714 16.6641V33.1876"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          id="Path_5"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M36.2132 10.794C36.7052 11.7207 36.803 12.8066 36.4845 13.8064C35.9335 15.5408 34.3059 16.705 32.4865 16.6661C30.6671 16.6272 29.0907 15.3945 28.6144 13.6381C28.5842 13.5361 28.4905 13.4661 28.3841 13.4661C28.2777 13.4661 28.184 13.5361 28.1538 13.6381C27.6673 15.4257 26.044 16.6662 24.1913 16.666C22.3387 16.6658 20.7156 15.425 20.2296 13.6373C20.1994 13.5352 20.1057 13.4651 19.9993 13.4651C19.8929 13.4651 19.7992 13.5352 19.769 13.6373C19.2827 15.425 17.6594 16.6656 15.8067 16.6656C13.954 16.6655 12.3308 15.4248 11.8447 13.637C11.8144 13.535 11.7207 13.465 11.6144 13.465C11.508 13.465 11.4143 13.535 11.384 13.637C10.9076 15.3931 9.33139 16.6257 7.51217 16.6646C5.69295 16.7036 4.0654 15.5397 3.51423 13.8055C3.19553 12.8056 3.29334 11.7195 3.78554 10.7926L6.63126 5.15925C7.19855 4.03625 8.34961 3.32812 9.60777 3.32812H30.3903C31.6484 3.32812 32.7995 4.03625 33.3668 5.15925L36.2132 10.794Z"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          id="Rectangle"
          x="3.32617"
          y="23.3359"
          width="15.0062"
          height="11.6715"
          rx="1"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

function Text({ width = 18, height = 19, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        d="M7.50195 9.56266H10.5032"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.00211 11.0598V8.05859"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.6328 15.4349L15.0959 13.9717C15.5175 13.5501 15.7546 12.9776 15.7546 12.3803V5.80984C15.7546 4.1524 14.4108 2.80859 12.7534 2.80859H5.25027C3.59283 2.80859 2.24902 4.1524 2.24902 5.80984V13.313C2.24902 14.9704 3.59283 16.3142 5.25027 16.3142H11.5101C12.3062 16.3142 13.0693 15.9983 13.6328 15.4349Z"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.252 16.3144V13.3131C11.252 12.484 11.9235 11.8125 12.7526 11.8125H15.7538"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Video({ width = 18, height = 19, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        d="M9 17.0586V2.05859M5.25 17.0586V13.3086M5.25 5.80859V2.05859M12.75 17.0586V13.3086M12.75 5.80859V2.05859M1.5 5.80859H16.5M1.5 13.3086H16.5M16.5 13.4586V5.65859C16.5 4.39848 16.5 3.76842 16.2548 3.28712C16.039 2.86375 15.6948 2.51954 15.2715 2.30383C14.7902 2.05859 14.1601 2.05859 12.9 2.05859L5.1 2.05859C3.83988 2.05859 3.20982 2.05859 2.72852 2.30383C2.30516 2.51954 1.96095 2.86375 1.74524 3.28712C1.5 3.76842 1.5 4.39848 1.5 5.65859L1.5 13.4586C1.5 14.7187 1.5 15.3488 1.74524 15.8301C1.96095 16.2534 2.30516 16.5976 2.72852 16.8134C3.20982 17.0586 3.83988 17.0586 5.1 17.0586H12.9C14.1601 17.0586 14.7902 17.0586 15.2715 16.8134C15.6948 16.5976 16.039 16.2534 16.2548 15.8301C16.5 15.3488 16.5 14.7187 16.5 13.4586Z"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Images({ width = 18, height = 19, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        d="M3.20407 16.1045L8.15147 11.1571C8.44849 10.8601 8.59699 10.7116 8.76824 10.656C8.91887 10.607 9.08113 10.607 9.23176 10.656C9.40301 10.7116 9.55152 10.8601 9.84853 11.1571L14.7629 16.0715M10.5 11.8086L12.6515 9.65712C12.9485 9.36011 13.097 9.2116 13.2682 9.15596C13.4189 9.10702 13.5811 9.10702 13.7318 9.15596C13.903 9.2116 14.0515 9.36011 14.3485 9.65712L16.5 11.8086M7.5 7.30859C7.5 8.13702 6.82843 8.80859 6 8.80859C5.17157 8.80859 4.5 8.13702 4.5 7.30859C4.5 6.48017 5.17157 5.80859 6 5.80859C6.82843 5.80859 7.5 6.48017 7.5 7.30859ZM5.1 16.3086H12.9C14.1601 16.3086 14.7902 16.3086 15.2715 16.0634C15.6948 15.8476 16.039 15.5034 16.2548 15.0801C16.5 14.5988 16.5 13.9687 16.5 12.7086V6.40859C16.5 5.14848 16.5 4.51842 16.2548 4.03712C16.039 3.61375 15.6948 3.26954 15.2715 3.05383C14.7902 2.80859 14.1601 2.80859 12.9 2.80859H5.1C3.83988 2.80859 3.20982 2.80859 2.72852 3.05383C2.30516 3.26954 1.96095 3.61375 1.74524 4.03712C1.5 4.51842 1.5 5.14848 1.5 6.40859V12.7086C1.5 13.9687 1.5 14.5988 1.74524 15.0801C1.96095 15.5034 2.30516 15.8476 2.72852 16.0634C3.20982 16.3086 3.83988 16.3086 5.1 16.3086Z"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Audio({ width = 18, height = 19, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        d="M6.75 14.0566V5.32317C6.75 4.96201 6.75 4.78144 6.8157 4.63498C6.87362 4.50588 6.96687 4.39579 7.0847 4.31744C7.21836 4.22855 7.39648 4.19887 7.75272 4.13949L14.3527 3.03949C14.8334 2.95937 15.0738 2.91931 15.2611 2.98889C15.4255 3.04995 15.5633 3.16668 15.6506 3.31879C15.75 3.49213 15.75 3.73581 15.75 4.22317V12.5566M6.75 14.0566C6.75 15.2993 5.74264 16.3066 4.5 16.3066C3.25736 16.3066 2.25 15.2993 2.25 14.0566C2.25 12.814 3.25736 11.8066 4.5 11.8066C5.74264 11.8066 6.75 12.814 6.75 14.0566ZM15.75 12.5566C15.75 13.7993 14.7426 14.8066 13.5 14.8066C12.2574 14.8066 11.25 13.7993 11.25 12.5566C11.25 11.314 12.2574 10.3066 13.5 10.3066C14.7426 10.3066 15.75 11.314 15.75 12.5566Z"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AudioMicrophone({
  width = 24,
  height = 24,
  fill = 'none',
  stroke = '#494B4F',
  ...props
}: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      fillRule="evenodd"
      clipRule="evenodd"
      stroke={stroke}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 15V15C10.343 15 9 13.657 9 12V6C9 4.343 10.343 3 12 3V3C13.657 3 15 4.343 15 6V12C15 13.657 13.657 15 12 15Z" />
      <path d="M18 10V12C18 15.314 15.314 18 12 18V18C8.686 18 6 15.314 6 12V10" />
      <path d="M12 18V21" />
      <path d="M7.82 21H16.18" />
    </svg>
  )
}

function EmptySearch({ width = 24, height = 24, fill = 'none', stroke = '#1D0092', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M6 12H18M3 6H21M9 18H15"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Tags({ width = 24, height = 24, fill = 'none', stroke = '#1D0092', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <path
        d="M8 8H8.01M2 5.2L2 9.67451C2 10.1637 2 10.4083 2.05526 10.6385C2.10425 10.8425 2.18506 11.0376 2.29472 11.2166C2.4184 11.4184 2.59135 11.5914 2.93726 11.9373L10.6059 19.6059C11.7939 20.7939 12.388 21.388 13.0729 21.6105C13.6755 21.8063 14.3245 21.8063 14.927 21.6105C15.612 21.388 16.2061 20.7939 17.3941 19.6059L19.6059 17.3941C20.7939 16.2061 21.388 15.612 21.6105 14.927C21.8063 14.3245 21.8063 13.6755 21.6105 13.0729C21.388 12.388 20.7939 11.7939 19.6059 10.6059L11.9373 2.93726C11.5914 2.59135 11.4184 2.4184 11.2166 2.29472C11.0376 2.18506 10.8425 2.10425 10.6385 2.05526C10.4083 2 10.1637 2 9.67452 2L5.2 2C4.0799 2 3.51984 2 3.09202 2.21799C2.7157 2.40973 2.40973 2.71569 2.21799 3.09202C2 3.51984 2 4.07989 2 5.2ZM8.5 8C8.5 8.27614 8.27614 8.5 8 8.5C7.72386 8.5 7.5 8.27614 7.5 8C7.5 7.72386 7.72386 7.5 8 7.5C8.27614 7.5 8.5 7.72386 8.5 8Z"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Bin({ width = 16, height = 17, fill = 'none', stroke = '#7A8696', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 17" fill={fill} {...props}>
      <path
        d="M10.6667 4.55827V4.02493C10.6667 3.2782 10.6667 2.90483 10.5213 2.61961C10.3935 2.36873 10.1895 2.16476 9.93865 2.03693C9.65344 1.8916 9.28007 1.8916 8.53333 1.8916H7.46667C6.71993 1.8916 6.34656 1.8916 6.06135 2.03693C5.81046 2.16476 5.60649 2.36873 5.47866 2.61961C5.33333 2.90483 5.33333 3.2782 5.33333 4.02493V4.55827M6.66667 8.22494V11.5583M9.33333 8.22494V11.5583M2 4.55827H14M12.6667 4.55827V12.0249C12.6667 13.145 12.6667 13.7051 12.4487 14.1329C12.2569 14.5092 11.951 14.8152 11.5746 15.0069C11.1468 15.2249 10.5868 15.2249 9.46667 15.2249H6.53333C5.41323 15.2249 4.85318 15.2249 4.42535 15.0069C4.04903 14.8152 3.74307 14.5092 3.55132 14.1329C3.33333 13.7051 3.33333 13.145 3.33333 12.0249V4.55827"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Timer({ width = 18, height = 18, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill={fill} {...props}>
      <path
        d="M3.75 2.25L1.5 4.5M16.5 4.5L14.25 2.25M4.5 14.25L3 15.75M13.5 14.25L15 15.75M9 6.75V9.75L10.5 11.25M9 15.75C10.5913 15.75 12.1174 15.1179 13.2426 13.9926C14.3679 12.8674 15 11.3413 15 9.75C15 8.1587 14.3679 6.63258 13.2426 5.50736C12.1174 4.38214 10.5913 3.75 9 3.75C7.4087 3.75 5.88258 4.38214 4.75736 5.50736C3.63214 6.63258 3 8.1587 3 9.75C3 11.3413 3.63214 12.8674 4.75736 13.9926C5.88258 15.1179 7.4087 15.75 9 15.75Z"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FaceEmoticon({ width = 16, height = 16, fill = 'none', stroke = '#7A8696', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <g clipPath="url(#clip0_15433_187445)">
        <path
          d="M5.33203 9.33301C5.33203 9.33301 6.33203 10.6663 7.9987 10.6663C9.66536 10.6663 10.6654 9.33301 10.6654 9.33301M9.9987 5.99967H10.0054M5.33203 5.99967H6.66536M14.6654 7.99967C14.6654 11.6816 11.6806 14.6663 7.9987 14.6663C4.3168 14.6663 1.33203 11.6816 1.33203 7.99967C1.33203 4.31778 4.3168 1.33301 7.9987 1.33301C11.6806 1.33301 14.6654 4.31778 14.6654 7.99967ZM10.332 5.99967C10.332 6.18377 10.1828 6.33301 9.9987 6.33301C9.8146 6.33301 9.66536 6.18377 9.66536 5.99967C9.66536 5.81558 9.8146 5.66634 9.9987 5.66634C10.1828 5.66634 10.332 5.81558 10.332 5.99967Z"
          stroke={stroke}
          strokeWidth="1.125"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_15433_187445">
          <rect width="16" height="16" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

function Brackets({ width = 16, height = 16, fill = 'none', stroke = '#7A8696', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M12.3792 13.3337C13.2206 13.3337 13.9032 12.6517 13.9032 11.8097V8.76233L14.6652 8.00033L13.9032 7.23833V4.19099C13.9032 3.34899 13.2212 2.66699 12.3792 2.66699M3.61803 2.66699C2.77603 2.66699 2.09403 3.34899 2.09403 4.19099V7.23833L1.33203 8.00033L2.09403 8.76233V11.8097C2.09403 12.6517 2.77603 13.3337 3.61803 13.3337"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Link({ width = 16, height = 16, fill = 'none', stroke = '#7A8696', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      <path
        d="M8.47106 12.2423L7.52825 13.1851C6.2265 14.4868 4.11595 14.4868 2.8142 13.1851C1.51245 11.8834 1.51245 9.7728 2.8142 8.47106L3.75701 7.52825M12.2423 8.47106L13.1851 7.52825C14.4868 6.2265 14.4868 4.11595 13.1851 2.8142C11.8834 1.51245 9.7728 1.51245 8.47106 2.8142L7.52825 3.75701M5.66632 10.333L10.333 5.6663"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Bold({ width = 24, height = 25, fill = '#6B7280', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M15.2504 11.9172C15.74 11.619 16.1532 11.2106 16.4571 10.7245C16.7609 10.2383 16.9469 9.68796 17.0004 9.11719C17.0097 8.60107 16.9172 8.08818 16.7282 7.60782C16.5392 7.12746 16.2575 6.68903 15.899 6.31758C15.5406 5.94613 15.1124 5.64893 14.6391 5.44296C14.1658 5.237 13.6565 5.1263 13.1404 5.11719H6.65039V19.1172H13.6504C14.1415 19.112 14.6269 19.01 15.0786 18.8172C15.5304 18.6245 15.9397 18.3446 16.2833 17.9935C16.6269 17.6425 16.898 17.2273 17.0811 16.7715C17.2642 16.3157 17.3557 15.8283 17.3504 15.3372V15.2172C17.3507 14.5243 17.1533 13.8457 16.7813 13.2611C16.4093 12.6766 15.8782 12.2103 15.2504 11.9172ZM8.65039 7.11719H12.8504C13.2766 7.104 13.6966 7.22147 14.0541 7.45384C14.4116 7.68621 14.6894 8.02236 14.8504 8.41719C15.0133 8.94497 14.9606 9.51578 14.7039 10.0048C14.4472 10.4939 14.0073 10.8615 13.4804 11.0272C13.2758 11.0872 13.0636 11.1175 12.8504 11.1172H8.65039V7.11719ZM13.2504 17.1172H8.65039V13.1172H13.2504C13.6766 13.104 14.0966 13.2215 14.4541 13.4538C14.8116 13.6862 15.0894 14.0224 15.2504 14.4172C15.4133 14.945 15.3606 15.5158 15.1039 16.0048C14.8472 16.4939 14.4073 16.8615 13.8804 17.0272C13.6758 17.0872 13.4636 17.1175 13.2504 17.1172Z"
        fill={fill}
      />
    </svg>
  )
}

function Italic({ width = 24, height = 25, fill = '#6B7280', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M11.7596 9.11719H13.7596L11.5596 19.1172H9.55957L11.7596 9.11719ZM13.4396 5.11719C13.2418 5.11719 13.0484 5.17584 12.884 5.28572C12.7196 5.3956 12.5914 5.55178 12.5157 5.7345C12.44 5.91723 12.4202 6.1183 12.4588 6.31228C12.4974 6.50626 12.5926 6.68444 12.7325 6.82429C12.8723 6.96415 13.0505 7.05939 13.2445 7.09797C13.4385 7.13656 13.6395 7.11675 13.8223 7.04107C14.005 6.96538 14.1612 6.83721 14.271 6.67276C14.3809 6.50831 14.4396 6.31497 14.4396 6.11719C14.4396 5.85197 14.3342 5.59762 14.1467 5.41008C13.9591 5.22254 13.7048 5.11719 13.4396 5.11719Z"
        fill={fill}
      />
    </svg>
  )
}

function StrikeThrough({ width = 24, height = 25, fill = '#6B7280', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M3 12.321H21V13.821H16.6342C16.8711 14.3182 16.9906 14.8632 16.9836 15.4139C16.9977 15.9364 16.8855 16.4545 16.6567 16.9245C16.428 17.3944 16.0893 17.8023 15.6694 18.1136C14.6579 18.8253 13.4378 19.1788 12.2025 19.118C11.3 19.1241 10.4062 18.9405 9.57916 18.579C8.82387 18.2657 8.16917 17.7509 7.68652 17.0909C7.24212 16.4607 7.00762 15.7065 7.01636 14.9354V14.822H7.30359V14.8209H7.64508V14.822H9.02V14.9354C9.00433 15.2868 9.07382 15.6367 9.22253 15.9555C9.37125 16.2742 9.59479 16.5523 9.87413 16.7661C10.5515 17.2484 11.372 17.4877 12.2025 17.4453C12.9356 17.4932 13.6645 17.3015 14.2792 16.8991C14.507 16.7306 14.6901 16.5088 14.8124 16.2531C14.9346 15.9975 14.9923 15.7157 14.9804 15.4326C14.9964 15.159 14.9459 14.8857 14.8332 14.6359C14.7205 14.3861 14.5491 14.1673 14.3335 13.9982C14.2451 13.9341 14.1533 13.875 14.0585 13.8209H3V12.321ZM16.3447 7.17784C15.9232 6.52285 15.3271 5.99862 14.6236 5.66423C13.8394 5.29064 12.9793 5.10369 12.1107 5.11803C10.8996 5.06605 9.70883 5.44207 8.74719 6.18016C8.33435 6.49901 8.00134 6.90951 7.77448 7.37923C7.54762 7.84895 7.43313 8.365 7.44006 8.88658C7.43656 9.38087 7.54659 9.86937 7.76166 10.3144H10.3583C10.275 10.2608 10.173 10.2087 10.1056 10.1538C9.90219 10.0037 9.73702 9.80772 9.62358 9.58177C9.51014 9.35581 9.45164 9.10627 9.45282 8.85344C9.43773 8.56483 9.49242 8.27684 9.61226 8.01385C9.73209 7.75086 9.91354 7.52062 10.1412 7.34264C10.7173 6.94311 11.4109 6.74857 12.1107 6.79021C12.8717 6.74183 13.6231 6.98043 14.2167 7.45891C14.465 7.6927 14.6594 7.97771 14.7865 8.29416C14.9136 8.61061 14.9703 8.95093 14.9527 9.29149V9.4049H16.9559V9.29149C16.9592 8.54289 16.7471 7.80913 16.3447 7.17784Z"
        fill={fill}
      />
    </svg>
  )
}

function BulletList({ width = 24, height = 25, fill = '#6B7280', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M4 10.6172C3.2 10.6172 2.5 11.3172 2.5 12.1172C2.5 12.9172 3.2 13.6172 4 13.6172C4.8 13.6172 5.5 12.9172 5.5 12.1172C5.5 11.3172 4.8 10.6172 4 10.6172ZM4 5.61719C3.2 5.61719 2.5 6.31719 2.5 7.11719C2.5 7.91719 3.2 8.61719 4 8.61719C4.8 8.61719 5.5 7.91719 5.5 7.11719C5.5 6.31719 4.8 5.61719 4 5.61719ZM4 15.6172C3.2 15.6172 2.5 16.3172 2.5 17.1172C2.5 17.9172 3.2 18.6172 4 18.6172C4.8 18.6172 5.5 17.9172 5.5 17.1172C5.5 16.3172 4.8 15.6172 4 15.6172ZM7.5 6.11719V8.11719H21.5V6.11719H7.5ZM7.5 18.1172H21.5V16.1172H7.5V18.1172ZM7.5 13.1172H21.5V11.1172H7.5V13.1172Z"
        fill={fill}
      />
    </svg>
  )
}

function OrderedList({ width = 24, height = 25, fill = '#6B7280', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M2.5 16.1172H4.5V16.6172H3.5V17.6172H4.5V18.1172H2.5V19.1172H5.5V15.1172H2.5V16.1172ZM3.5 9.11719H4.5V5.11719H2.5V6.11719H3.5V9.11719ZM2.5 11.1172H4.3L2.5 13.2172V14.1172H5.5V13.1172H3.7L5.5 11.0172V10.1172H2.5V11.1172ZM7.5 6.11719V8.11719H21.5V6.11719H7.5ZM7.5 18.1172H21.5V16.1172H7.5V18.1172ZM7.5 13.1172H21.5V11.1172H7.5V13.1172Z"
        fill={fill}
      />
    </svg>
  )
}

function Code({ width = 24, height = 24, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill={fill} {...props}>
      <polyline
        points="16 18 22 12 16 6"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="8 6 2 12 8 18"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Sales({ width = 24, height = 24, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 13 20" fill={fill} {...props}>
      <path
        d="M1 13.6C1 15.5882 2.61177 17.2 4.6 17.2H8.2C10.1882 17.2 11.8 15.5882 11.8 13.6C11.8 11.6118 10.1882 10 8.2 10H4.6C2.61178 10 1 8.38822 1 6.4C1 4.41177 2.61177 2.8 4.6 2.8H8.2C10.1882 2.8 11.8 4.41177 11.8 6.4M6.4 1V19"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  )
}

function Wallet({ width = 40, height = 40, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill={fill} {...props}>
      {' '}
      <path
        d="M6.66617 11.3343H3.66492C2.74406 11.3343 1.99756 10.5878 1.99756 9.66698V4.33142C1.99756 3.88921 2.17323 3.46511 2.48592 3.15242C2.79861 2.83973 3.22271 2.66406 3.66492 2.66406H11.6683C12.5891 2.66406 13.3356 3.41057 13.3356 4.33142V6.66573"
        stroke="#3A9120"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3344 4.6655H10.6675"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.99805 9.33347H4.66499"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse
        cx="11.6682"
        cy="11.0012"
        rx="3.00125"
        ry="3.00125"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.6775 10.4062L11.417 11.666L10.6592 10.9105"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.48738 8.1784C5.83624 7.52725 5.83624 6.47154 6.48738 5.82039C7.13853 5.16924 8.19425 5.16924 8.84539 5.82039"
        stroke="#3A9120"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Refund({ width = 40, height = 40, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 40 40" fill={fill} {...props}>
      <path
        d="M30.6071 9.39375C36.4654 15.2521 36.4654 24.7487 30.6071 30.6071C24.7487 36.4654 15.2521 36.4654 9.39375 30.6071C3.53542 24.7487 3.53542 15.2521 9.39375 9.39375C15.2521 3.53542 24.7487 3.53542 30.6071 9.39375"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.75 21.1783L21.1783 11.75"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.8203 23.5352V28.2485H23.5336"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28.2486 18.8213L18.8203 28.2496"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.4688 11.75H21.1821V16.4633"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Automations({ width = 40, height = 40, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 22 20" fill={fill} {...props}>
      <mask
        id="mask0_20261_42204"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="1"
        y="2"
        width="22"
        height="20"
      >
        <path
          d="M12 16C10.1246 16 9 15 9 15"
          stroke="#323232"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15 15C15 15 13.8754 16 12 16"
          stroke="#323232"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M12 7L12 8" stroke="#363940" strokeWidth="1.3" strokeLinecap="round" />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11 19H18C19.105 19 20 18.105 20 17V10.5C20 9.395 19.105 8.5 18 8.5H6C4.895 8.5 4 9.395 4 10.5V17C4 18.105 4.895 19 6 19H7L9 21L11 19Z"
          stroke="#363940"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="2" y="11" width="2" height="5" rx="0.5" stroke="#494B4F" strokeWidth="1.3" />
        <rect x="20" y="11" width="2" height="5" rx="0.5" stroke="#494B4F" strokeWidth="1.3" />
        <circle cx="15" cy="12" r="1" fill="#494B4F" />
        <circle cx="9" cy="12" r="1" fill="#494B4F" />
        <circle cx="12" cy="5" r="1.65" stroke="#363940" strokeWidth="1.3" />
      </mask>
      <g mask="url(#mask0_20261_42204)">
        <rect width="24" height="24" fill="#323232" />
      </g>
    </svg>
  )
}

function Email({ width = 48, height = 48, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 48 48" fill={fill} {...props}>
      <rect width="48" height="48" rx="8" fill="#3F11F5" />
      <path
        d="M35.875 31.5L27.5714 24M20.4286 24L12.125 31.5M11.5 17.75L21.7061 24.8943C22.5326 25.4728 22.9458 25.7621 23.3953 25.8741C23.7924 25.9731 24.2076 25.9731 24.6047 25.8741C25.0542 25.7621 25.4674 25.4728 26.2938 24.8943L36.5 17.75M17.5 34H30.5C32.6002 34 33.6503 34 34.4525 33.5913C35.1581 33.2317 35.7317 32.6581 36.0913 31.9525C36.5 31.1503 36.5 30.1002 36.5 28V20C36.5 17.8998 36.5 16.8497 36.0913 16.0475C35.7317 15.3419 35.1581 14.7683 34.4525 14.4087C33.6503 14 32.6002 14 30.5 14H17.5C15.3998 14 14.3497 14 13.5475 14.4087C12.8419 14.7683 12.2683 15.3419 11.9087 16.0475C11.5 16.8497 11.5 17.8998 11.5 20V28C11.5 30.1002 11.5 31.1503 11.9087 31.9525C12.2683 32.6581 12.8419 33.2317 13.5475 33.5913C14.3497 34 15.3998 34 17.5 34Z"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function WhatsApp({ width = 48, height = 48, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 48 48" fill={fill} {...props}>
      <rect width="48" height="48" rx="8" fill="#00D95F" />
      <path
        d="M12 35.1112L13.7219 28.7086C12.3332 26.2144 11.892 23.304 12.4793 20.5113C13.0665 17.7186 14.6429 15.231 16.919 13.505C19.1951 11.7789 22.0184 10.9302 24.8707 11.1146C27.7231 11.299 30.4131 12.5041 32.4473 14.5088C34.4815 16.5135 35.7233 19.1833 35.9449 22.0283C36.1665 24.8732 35.353 27.7026 33.6537 29.9971C31.9544 32.2916 29.4832 33.8974 26.6937 34.5197C23.9042 35.1421 20.9835 34.7393 18.4675 33.3853L12 35.1112ZM18.7793 30.9894L19.1793 31.2263C21.0017 32.3047 23.1303 32.751 25.2333 32.4955C27.3362 32.2401 29.2955 31.2974 30.8058 29.8142C32.3161 28.331 33.2925 26.3907 33.5828 24.2957C33.8732 22.2007 33.4613 20.0686 32.4112 18.2317C31.3611 16.3948 29.7318 14.9563 27.7774 14.1404C25.8229 13.3245 23.6529 13.1769 21.6056 13.7207C19.5584 14.2645 17.7488 15.4692 16.4589 17.147C15.169 18.8247 14.4713 20.8813 14.4744 22.9963C14.4727 24.75 14.9585 26.4697 15.8778 27.9641L16.1286 28.3769L15.1659 31.9505L18.7793 30.9894Z"
        fill="white"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M28.4872 24.6395C28.2527 24.4507 27.9782 24.3178 27.6845 24.2509C27.3908 24.1841 27.0857 24.185 26.7924 24.2537C26.3517 24.4364 26.067 25.1268 25.7823 25.4719C25.7222 25.5547 25.634 25.6127 25.5342 25.6351C25.4343 25.6576 25.3297 25.6429 25.2399 25.5938C23.6267 24.963 22.2744 23.8062 21.4028 22.3112C21.3285 22.218 21.2933 22.0995 21.3047 21.9809C21.3161 21.8622 21.3731 21.7526 21.4639 21.6751C21.7814 21.3612 22.0146 20.9724 22.1418 20.5448C22.17 20.0731 22.0618 19.6032 21.8299 19.1912C21.6507 18.6135 21.3096 18.0992 20.8469 17.709C20.6083 17.6018 20.3437 17.5659 20.0851 17.6055C19.8265 17.6451 19.5848 17.7586 19.3894 17.9323C19.0501 18.2246 18.7807 18.5891 18.6012 18.9991C18.4217 19.409 18.3366 19.854 18.3521 20.3011C18.3532 20.5522 18.3851 20.8023 18.4471 21.0456C18.6045 21.6303 18.8466 22.1889 19.1657 22.7038C19.3959 23.0982 19.6471 23.48 19.9182 23.8476C20.7992 25.055 21.9066 26.0802 23.179 26.8662C23.8175 27.2656 24.4999 27.5903 25.2128 27.834C25.9533 28.1691 26.7709 28.2978 27.5788 28.2062C28.0391 28.1367 28.4752 27.9553 28.8488 27.6779C29.2223 27.4006 29.5219 27.0358 29.7211 26.6157C29.8381 26.362 29.8736 26.0783 29.8227 25.8036C29.7007 25.2418 28.9482 24.9102 28.4872 24.6395Z"
        fill="white"
      />
    </svg>
  )
}

function Telegram({ width = 48, height = 48, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 48 48" fill={fill} {...props}>
      <rect width="48" height="48" rx="8" fill="#34AADF" />
      <path
        d="M13.3537 23.1481C13.3537 23.1481 23.1191 19.0351 26.506 17.5868C27.8043 17.0075 32.2072 15.1537 32.2072 15.1537C32.2072 15.1537 34.2393 14.3427 34.07 16.3123C34.0135 17.1234 33.5619 19.9619 33.1104 23.0323C32.433 27.3771 31.6992 32.1274 31.6992 32.1274C31.6992 32.1274 31.5863 33.4598 30.6267 33.6916C29.6671 33.9233 28.0865 32.8806 27.8043 32.6488C27.5784 32.475 23.5707 29.8681 22.1031 28.5936C21.7079 28.2461 21.2564 27.5509 22.1595 26.7399C24.1916 24.8281 26.6189 22.453 28.0865 20.9468C28.7639 20.2516 29.4412 18.6296 26.6188 20.5992C22.6111 23.4378 18.6598 26.1026 18.6598 26.1026C18.6598 26.1026 17.7566 26.6819 16.0632 26.1605C14.3697 25.6392 12.394 24.944 12.394 24.944C12.394 24.944 11.0394 24.0751 13.3537 23.1481Z"
        fill="white"
      />
    </svg>
  )
}

function DoubleCheck({ width = 16, height = 9, fill = '#FFFFFF', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 9" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15.2733 0.34375L15.854 0.830525L9.57051 8.23479L7.02344 6.07314L8.10209 4.80124L9.57051 5.53718L15.2733 0.34375ZM10.1709 0.234375L10.7515 0.72115L4.46802 8.12542L0.140625 4.46795L1.10688 3.65792L4.46802 5.42781L10.1709 0.234375Z"
        fill={fill}
      />
    </svg>
  )
}

function PaperClip({ width = 18, height = 19, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        d="M15.8623 8.73184L9.10064 15.4936C7.56295 17.0312 5.06986 17.0312 3.53217 15.4936C1.99448 13.9559 1.99448 11.4628 3.53217 9.92508L10.2939 3.16338C11.319 2.13825 12.9811 2.13825 14.0062 3.16338C15.0313 4.1885 15.0313 5.85056 14.0062 6.87569L7.50965 13.3722C6.99709 13.8848 6.16606 13.8848 5.65349 13.3722C5.14093 12.8597 5.14093 12.0286 5.65349 11.5161L11.3545 5.81503"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SendPaperPlane({ height = 24, width = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M2.49687 10.5241C2.49687 6.38026 5.85614 3.021 10 3.021C14.1439 3.021 17.5031 6.38026 17.5031 10.5241C17.5031 14.668 14.1439 18.0272 10 18.0272"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.20341 13.4344L7.52647 11.2052L5.58732 10.5999C5.48716 10.5692 5.4176 10.4782 5.41421 10.3735C5.41082 10.2688 5.47435 10.1735 5.57232 10.1364L12.9512 7.29022C13.0767 7.24252 13.2182 7.26667 13.3208 7.35329C13.4233 7.43991 13.4708 7.57536 13.4448 7.70706L12.2051 13.5495C12.1714 13.7097 12.0585 13.8417 11.9054 13.8997C11.7524 13.9577 11.5804 13.9338 11.4489 13.8363L9.6882 12.5357L8.65027 13.5462C8.583 13.6115 8.48673 13.6374 8.39574 13.6147C8.30476 13.5919 8.23201 13.5238 8.20341 13.4344V13.4344Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.33055 17.1934L5.83159 14.6924"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66528 18.027L7.49896 17.1934"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.49687 13.8588L3.33055 13.0251"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MovementArrows({ width = 18, height = 19, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        d="M5.25 11.8086L9 15.5586L12.75 11.8086M5.25 7.30859L9 3.55859L12.75 7.30859"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IGaming({ width = 18, height = 19, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 19" fill={fill} {...props}>
      <path
        d="M5.25 11.8086L9 15.5586L12.75 11.8086M5.25 7.30859L9 3.55859L12.75 7.30859"
        stroke={stroke}
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PlayVideo({ width = 40, height = 40, fill = 'none', stroke = '#FFFFFF', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 40 40" fill={fill} {...props}>
      <path
        d="M8.33203 8.3152C8.33203 6.6966 8.33203 5.88729 8.66951 5.44117C8.96352 5.05253 9.4129 4.81203 9.89936 4.78298C10.4578 4.74964 11.1311 5.19856 12.4779 6.0964L30.0038 17.7804C31.1166 18.5222 31.673 18.8932 31.8669 19.3607C32.0365 19.7695 32.0365 20.2289 31.8669 20.6376C31.673 21.1051 31.1166 21.4761 30.0038 22.218L12.4779 33.9019C11.1311 34.7998 10.4578 35.2487 9.89936 35.2153C9.4129 35.1863 8.96352 34.9458 8.66951 34.5571C8.33203 34.111 8.33203 33.3017 8.33203 31.6831V8.3152Z"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ClosePill({ width = 16, height = 17, fill = 'none', stroke = '#7A8696', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 17" fill={fill} {...props}>
      <path
        d="M5.33203 5.89062L10.6654 11.224"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6654 5.89062L5.33203 11.224"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Number404({ width = 880, height = 357, fill = 'none', stroke = '#7A8696', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 880 357" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M439.348 356.4C411.664 356.4 387.902 349.378 368.062 335.336C348.335 321.181 333.148 300.792 322.5 274.167C311.964 247.429 306.696 215.243 306.696 177.609C306.808 139.977 312.132 107.96 322.668 81.5591C333.316 55.0466 348.503 34.8248 368.23 20.8956C388.07 6.96457 411.775 0 439.348 0C466.921 0 490.628 6.96457 510.467 20.8956C530.306 34.8248 545.493 55.0466 556.03 81.5591C566.678 108.072 572.001 140.089 572.001 177.609C572.001 215.357 566.678 247.599 556.03 274.335C545.493 300.96 530.306 321.293 510.467 335.336C490.74 349.378 467.034 356.4 439.348 356.4ZM439.348 303.655C460.869 303.655 477.85 293.039 490.291 271.808C502.845 250.462 509.122 219.064 509.122 177.609C509.122 150.199 506.264 127.17 500.547 108.521C494.831 89.8714 486.761 75.8302 476.337 66.3923C465.913 56.8442 453.583 52.0692 439.348 52.0692C417.94 52.0692 401.016 62.7429 388.574 84.0865C376.132 105.318 369.855 136.494 369.744 177.609C369.632 205.133 372.378 228.275 377.982 247.037C383.698 265.797 391.769 279.952 402.192 289.502C412.616 298.938 425.001 303.655 439.348 303.655Z"
        fill="#F0F2F8"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 285.795V236.083L146.103 4.719H223.778V234.397H267.828V285.795H223.778V349.827H164.261V285.795H0ZM162.244 75.4923H164.933V234.397H63.8888V231.702L162.244 75.4923Z"
        fill="#F0F2F8"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M612.172 236.083V285.795H776.433V349.827H835.951V285.795H880V234.397H835.951V4.719H758.276L612.172 236.083ZM777.106 75.4923H774.416L676.061 231.702V234.397H777.106V75.4923Z"
        fill="#F0F2F8"
      />
    </svg>
  )
}

function Reload({ width = 20, height = 24, fill = 'none', stroke = '#1D0092', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 24" fill={fill} strokeWidth="1.5" {...props}>
      <path
        d="M15 5.1254C17.1213 6.67094 18.5 9.17447 18.5 12C18.5 16.6944 14.6944 20.5 10 20.5H9.5M5 18.8746C2.87867 17.3291 1.5 14.8255 1.5 12C1.5 7.30559 5.30558 3.50001 10 3.50001H10.5M11 22.4L9 20.4L11 18.4M9 5.60001L11 3.60001L9 1.60001"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TagModel({ width = 18, height = 18, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill={fill} {...props}>
      <path
        d="M15.75 8.25L10.0544 2.55442C9.66527 2.16527 9.4707 1.9707 9.24364 1.83156C9.04233 1.70819 8.82285 1.61729 8.59327 1.56217C8.33432 1.5 8.05916 1.5 7.50883 1.5L4.5 1.5M2.25 6.525L2.25 8.00589C2.25 8.37277 2.25 8.55622 2.29145 8.72885C2.32819 8.8819 2.3888 9.02822 2.47104 9.16243C2.5638 9.3138 2.69352 9.44352 2.95294 9.70294L8.80294 15.5529C9.39697 16.147 9.69398 16.444 10.0365 16.5553C10.3377 16.6532 10.6623 16.6532 10.9635 16.5553C11.306 16.444 11.603 16.147 12.1971 15.5529L14.0529 13.6971C14.647 13.103 14.944 12.806 15.0553 12.4635C15.1532 12.1623 15.1532 11.8377 15.0553 11.5365C14.944 11.194 14.647 10.897 14.0529 10.3029L8.57794 4.82794C8.31852 4.56852 8.1888 4.4388 8.03743 4.34604C7.90322 4.2638 7.7569 4.20319 7.60385 4.16645C7.43122 4.125 7.24777 4.125 6.88089 4.125H4.65C3.80992 4.125 3.38988 4.125 3.06901 4.28849C2.78677 4.4323 2.5573 4.66177 2.41349 4.94401C2.25 5.26488 2.25 5.68492 2.25 6.525Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function sentenceColor({ width = 24, height = 25, fill = '#6B7280', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M15.1996 13.6112C15.1996 13.6112 11.5996 17.5112 11.5996 19.9112C11.593 20.3905 11.681 20.8664 11.8583 21.3118C12.0357 21.7571 12.299 22.1632 12.6333 22.5068C13.3084 23.2007 14.2316 23.5979 15.1996 23.6112C16.1677 23.6244 17.1013 23.2526 17.7952 22.5775C18.1388 22.2432 18.4131 21.8445 18.6026 21.4042C18.7921 20.9639 18.893 20.4905 18.8996 20.0112V19.9112C18.8996 17.5112 15.1996 13.6112 15.1996 13.6112ZM13.7296 12.2542L14.3986 11.5302L12.0996 5.11719H10.0996L5.09961 19.1172H7.09961L8.52961 15.1172H11.4726C12.1513 14.1081 12.9044 13.1511 13.7256 12.2542H13.7296ZM11.0996 7.91719L12.9596 13.1172H9.24361L11.0996 7.91719Z"
        fill={fill}
      />
    </svg>
  )
}

function emojiFace({ width = 24, height = 25, fill = '#6B7280', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M11.991 3.1172C10.2114 3.11898 8.47218 3.64833 6.99333 4.63834C5.51447 5.62836 4.36232 7.03459 3.68251 8.67928C3.0027 10.324 2.82575 12.1333 3.17404 13.8785C3.52232 15.6238 4.38019 17.2266 5.63922 18.4843C6.89825 19.7421 8.50192 20.5984 10.2475 20.9449C11.9931 21.2915 13.8022 21.1127 15.4462 20.4312C17.0902 19.7498 18.4953 18.5962 19.4839 17.1164C20.4724 15.6365 21 13.8968 21 12.1172C21.0006 10.9344 20.7679 9.76306 20.3152 8.67028C19.8626 7.5775 19.1989 6.58471 18.3621 5.74875C17.5253 4.91279 16.5318 4.25006 15.4386 3.79851C14.3454 3.34695 13.1738 3.11543 11.991 3.1172ZM12 19.1172C10.6155 19.1172 9.26216 18.7067 8.11101 17.9375C6.95987 17.1683 6.06266 16.0751 5.53285 14.796C5.00303 13.5169 4.86441 12.1094 5.13451 10.7516C5.4046 9.3937 6.07129 8.14642 7.05026 7.16745C8.02922 6.18848 9.2765 5.5218 10.6344 5.2517C11.9922 4.9816 13.3997 5.12023 14.6788 5.65004C15.9579 6.17985 17.0511 7.07706 17.8203 8.22821C18.5895 9.37935 19 10.7327 19 12.1172C19.0003 13.0365 18.8194 13.9469 18.4677 14.7963C18.116 15.6457 17.6004 16.4174 16.9503 17.0675C16.3003 17.7176 15.5285 18.2332 14.6791 18.5849C13.8297 18.9366 12.9193 19.1174 12 19.1172ZM15.105 13.9172H16.608C16.2464 14.8452 15.6131 15.6424 14.7909 16.2044C13.9687 16.7665 12.996 17.0672 12 17.0672C11.0041 17.0672 10.0313 16.7665 9.20912 16.2044C8.38692 15.6424 7.75358 14.8452 7.392 13.9172H8.895C9.20819 14.4641 9.66027 14.9186 10.2055 15.2346C10.7507 15.5507 11.3698 15.7172 12 15.7172C12.6302 15.7172 13.2493 15.5507 13.7945 15.2346C14.3397 14.9186 14.7918 14.4641 15.105 13.9172ZM7.5 9.8672C7.5 9.60019 7.57918 9.33918 7.72752 9.11718C7.87586 8.89517 8.0867 8.72214 8.33338 8.61996C8.58006 8.51778 8.8515 8.49105 9.11338 8.54314C9.37525 8.59523 9.6158 8.7238 9.8046 8.9126C9.9934 9.1014 10.122 9.34195 10.1741 9.60383C10.2262 9.8657 10.1994 10.1371 10.0972 10.3838C9.99506 10.6305 9.82203 10.8413 9.60002 10.9897C9.37802 11.138 9.11701 11.2172 8.85 11.2172C8.49196 11.2172 8.14858 11.075 7.89541 10.8218C7.64224 10.5686 7.5 10.2252 7.5 9.8672ZM13.8 9.8672C13.8 9.60019 13.8792 9.33918 14.0275 9.11718C14.1759 8.89517 14.3867 8.72214 14.6334 8.61996C14.8801 8.51778 15.1515 8.49105 15.4134 8.54314C15.6753 8.59523 15.9158 8.7238 16.1046 8.9126C16.2934 9.1014 16.422 9.34195 16.4741 9.60383C16.5262 9.8657 16.4994 10.1371 16.3972 10.3838C16.2951 10.6305 16.122 10.8413 15.9 10.9897C15.678 11.138 15.417 11.2172 15.15 11.2172C14.792 11.2172 14.4486 11.075 14.1954 10.8218C13.9422 10.5686 13.8 10.2252 13.8 9.8672Z"
        fill={fill}
      />
    </svg>
  )
}

function CircleStatus({ width = 8, height = 8, fill = '#78C95F', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 8 8" fill={fill} {...props}>
      <circle cx="4" cy="4.5" r="4" fill={fill} />
    </svg>
  )
}

function AlignLeft({ width = 24, height = 24, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M4 6l16 0" />
      <path d="M4 12l10 0" />
      <path d="M4 18l14 0" />
    </svg>
  )
}

function AlignRight({ width = 24, height = 24, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M4 6l16 0" />
      <path d="M10 12l10 0" />
      <path d="M6 18l14 0" />
    </svg>
  )
}

function AlignCenter({ width = 24, height = 24, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M4 6l16 0" />
      <path d="M8 12l8 0" />
      <path d="M6 18l12 0" />
    </svg>
  )
}

function AlignJustified({ width = 24, height = 24, fill = 'none', stroke = '#494B4F', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M4 6l16 0" />
      <path d="M4 12l16 0" />
      <path d="M4 18l12 0" />
    </svg>
  )
}

function ReverseLeft({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M4 7H14C17.3137 7 20 9.68629 20 13C20 16.3137 17.3137 19 14 19H4M4 7L8 3M4 7L8 11"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ReverseRight({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill={fill} {...props}>
      <path
        d="M20 7H10C6.68629 7 4 9.68629 4 13C4 16.3137 6.68629 19 10 19H20M20 7L16 3M20 7L16 11"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Heading1({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 12h8" />
      <path d="M4 18V6" />
      <path d="M12 18V6" />
      <path d="m17 12 3-2v8" />
    </svg>
  )
}

function Heading2({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 12h8" />
      <path d="M4 18V6" />
      <path d="M12 18V6" />
      <path d="M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1" />
    </svg>
  )
}

function Heading3({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      {...props}
    >
      <path d="M4 12h8" />
      <path d="M4 18V6" />
      <path d="M12 18V6" />
      <path d="M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2" />
      <path d="M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2" />
    </svg>
  )
}

function Heading4({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 12h8" />
      <path d="M4 18V6" />
      <path d="M12 18V6" />
      <path d="M17 10v4h4" />
      <path d="M21 10v8" />
    </svg>
  )
}

function ArrowRightIntegration({
  width = 24,
  height = 24,
  fill = 'none',
  stroke = '#7A8696',
  ...props
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 12"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M15 6H1"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 11L15 6"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 1L15 6"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Heading5({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 12h8" />
      <path d="M4 18V6" />
      <path d="M12 18V6" />
      <path d="M17 13v-3h4" />
      <path d="M17 17.7c.4.2.8.3 1.3.3 1.5 0 2.7-1.1 2.7-2.5S19.8 13 18.3 13H17" />
    </svg>
  )
}

function Heading6({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 12h8" />
      <path d="M4 18V6" />
      <path d="M12 18V6" />
      <circle cx="19" cy="16" r="2" />
      <path d="M20 10c-2 2-3 3.5-3 6" />
    </svg>
  )
}

function RemoveFormatting({
  width = 24,
  height = 24,
  fill = 'none',
  stroke = '#6B7280',
  ...props
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 7V4h16v3" />
      <path d="M5 20h6" />
      <path d="M13 4 8 20" />
      <path d="m15 15 5 5" />
      <path d="m20 15-5 5" />
    </svg>
  )
}

function LineDashed({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M5 12h2" />
      <path d="M17 12h2" />
      <path d="M11 12h2" />
    </svg>
  )
}

function Subscript({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m4 5 8 8" />
      <path d="m12 5-8 8" />
      <path d="M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07" />
    </svg>
  )
}

function Superscript({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m4 19 8-8" />
      <path d="m12 19-8-8" />
      <path d="M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06" />
    </svg>
  )
}

function Paragraph({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M4 7C4 6.06812 4 5.60218 4.15224 5.23463C4.35523 4.74458 4.74458 4.35523 5.23463 4.15224C5.60218 4 6.06812 4 7 4H17C17.9319 4 18.3978 4 18.7654 4.15224C19.2554 4.35523 19.6448 4.74458 19.8478 5.23463C20 5.60218 20 6.06812 20 7M9 20H15M12 4V20"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Eraser({ width = 24, height = 24, fill = 'none', stroke = '#6B7280', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      stroke={stroke}
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
      <path d="M22 21H7" />
      <path d="m5 11 9 9" />
    </svg>
  )
}

function CreditCard({ width = 15, height = 10, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 15 10"
      fill={fill}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.45269 8.22174C6.66332 8.88713 5.63936 9.2888 4.52046 9.2888C2.02388 9.2888 0 7.28901 0 4.82214C0 2.35526 2.02388 0.355469 4.52046 0.355469C5.63936 0.355469 6.66332 0.757146 7.45269 1.42253C8.24206 0.757146 9.26601 0.355469 10.3849 0.355469C12.8815 0.355469 14.9054 2.35526 14.9054 4.82214C14.9054 7.28901 12.8815 9.2888 10.3849 9.2888C9.26601 9.2888 8.24206 8.88713 7.45269 8.22174Z"
        fill="#ED0006"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.45215 8.22174C8.42408 7.40248 9.04038 6.18342 9.04038 4.82214C9.04038 3.46085 8.42408 2.2418 7.45215 1.42253C8.24152 0.757146 9.26547 0.355469 10.3844 0.355469C12.881 0.355469 14.9048 2.35526 14.9048 4.82214C14.9048 7.28901 12.881 9.2888 10.3844 9.2888C9.26547 9.2888 8.24152 8.88712 7.45215 8.22174Z"
        fill="#F9A000"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.45249 8.21719C8.42443 7.39792 9.04072 6.17886 9.04072 4.81758C9.04072 3.45629 8.42443 2.23724 7.45249 1.41797C6.48055 2.23724 5.86426 3.45629 5.86426 4.81758C5.86426 6.17886 6.48055 7.39792 7.45249 8.21719Z"
        fill="#FF5E00"
      />
    </svg>
  )
}

const Affiliates = ({ width = 24, height = 24, fill = 'none', ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 22 20" fill={fill} {...props}>
      <path
        d="M1.49954 7H20.4995M8.99954 1L6.99954 7L10.9995 18.5L14.9995 7L12.9995 1M11.6141 18.2625L20.5727 7.51215C20.7246 7.32995 20.8005 7.23885 20.8295 7.13717C20.8551 7.04751 20.8551 6.95249 20.8295 6.86283C20.8005 6.76114 20.7246 6.67005 20.5727 6.48785L16.2394 1.28785C16.1512 1.18204 16.1072 1.12914 16.0531 1.09111C16.0052 1.05741 15.9518 1.03238 15.8953 1.01717C15.8314 1 15.7626 1 15.6248 1H6.37424C6.2365 1 6.16764 1 6.10382 1.01717C6.04728 1.03238 5.99385 1.05741 5.94596 1.09111C5.89192 1.12914 5.84783 1.18204 5.75966 1.28785L1.42633 6.48785C1.2745 6.67004 1.19858 6.76114 1.16957 6.86283C1.144 6.95249 1.144 7.04751 1.16957 7.13716C1.19858 7.23885 1.2745 7.32995 1.42633 7.51215L10.385 18.2625C10.596 18.5158 10.7015 18.6424 10.8279 18.6886C10.9387 18.7291 11.0603 18.7291 11.1712 18.6886C11.2975 18.6424 11.4031 18.5158 11.6141 18.2625Z"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CircleInfo({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 17.5V17.5C5.8575 17.5 2.5 14.1425 2.5 10V10C2.5 5.8575 5.8575 2.5 10 2.5V2.5C14.1425 2.5 17.5 5.8575 17.5 10V10C17.5 14.1425 14.1425 17.5 10 17.5Z"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.99884 6.66732C9.88384 6.66732 9.79051 6.76065 9.79134 6.87565C9.79134 6.99065 9.88468 7.08398 9.99968 7.08398C10.1147 7.08398 10.208 6.99065 10.208 6.87565C10.208 6.76065 10.1147 6.66732 9.99884 6.66732"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.99967 10V14.1667"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function QuestionCircle({ width = 19, height = 19, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 19 19"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M9.50001 10.688V9.50002C10.3748 9.50002 11.084 8.79084 11.084 7.91602C11.084 7.04121 10.3748 6.33203 9.50001 6.33203C8.62519 6.33203 7.91602 7.04121 7.91602 7.91602"
        stroke="#1D0092"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="9.50004"
        cy="9.50101"
        r="7.12797"
        stroke="#1D0092"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.50049 12.6279C9.47862 12.6279 9.46089 12.6456 9.46089 12.6675C9.46089 12.6894 9.47862 12.7071 9.50049 12.7071C9.52236 12.7071 9.54009 12.6894 9.54009 12.6675C9.54009 12.6456 9.52236 12.6279 9.50049 12.6279"
        stroke="#1D0092"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Cloud({ width = 24, height = 24, stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <g id="Group">
        <path
          id="Path"
          d="M10.5 18.75L11.75 20L13.75 18"
          stroke="#1D0092"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          id="Path_2"
          d="M7.7 19H7C4.23858 19 2 16.7614 2 14C2.00446 11.5058 3.85166 9.39889 6.32379 9.06818C7.15 6.63691 9.43218 5.00125 12 5C15.3137 5 18 7.68629 18 11C20.2091 11 22 12.7909 22 15C22 17.2091 20.2091 19 18 19H16.5"
          stroke="#1D0092"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

function MagiWand({ width = 24, height = 24, stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill="none" {...props}>
      <path
        d="M11.25 3V1.5M11.25 12V10.5M6 6.75H7.5M15 6.75H16.5M13.35 8.85L14.25 9.75M13.35 4.65L14.25 3.75M2.25 15.75L9 9M9.15 4.65L8.25 3.75"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Commission({ width = 24, height = 24, stroke = '#363940', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 36 36" fill="none" {...props}>
      <path
        d="M13.0007 12.9987H13.0173M23.0007 22.9987H23.0173M24.6673 11.332L11.334 24.6654M13.834 12.9987C13.834 13.4589 13.4609 13.832 13.0007 13.832C12.5404 13.832 12.1673 13.4589 12.1673 12.9987C12.1673 12.5385 12.5404 12.1654 13.0007 12.1654C13.4609 12.1654 13.834 12.5385 13.834 12.9987ZM23.834 22.9987C23.834 23.4589 23.4609 23.832 23.0007 23.832C22.5404 23.832 22.1673 23.4589 22.1673 22.9987C22.1673 22.5385 22.5404 22.1654 23.0007 22.1654C23.4609 22.1654 23.834 22.5385 23.834 22.9987ZM34.6673 17.9987C34.6673 27.2034 27.2054 34.6654 18.0007 34.6654C8.79591 34.6654 1.33398 27.2034 1.33398 17.9987C1.33398 8.79395 8.79591 1.33203 18.0007 1.33203C27.2054 1.33203 34.6673 8.79395 34.6673 17.9987Z"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Marketplace({ width = 16, height = 16, stroke = '#363940', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M13 19V13.6C13 13.0399 13 12.7599 12.891 12.546C12.7951 12.3578 12.6422 12.2049 12.454 12.109C12.2401 12 11.9601 12 11.4 12H8.6C8.03995 12 7.75992 12 7.54601 12.109C7.35785 12.2049 7.20487 12.3578 7.10899 12.546C7 12.7599 7 13.0399 7 13.6V19M1 5C1 6.65685 2.34315 8 4 8C5.65685 8 7 6.65685 7 5C7 6.65685 8.34315 8 10 8C11.6569 8 13 6.65685 13 5C13 6.65685 14.3431 8 16 8C17.6569 8 19 6.65685 19 5M4.2 19H15.8C16.9201 19 17.4802 19 17.908 18.782C18.2843 18.5903 18.5903 18.2843 18.782 17.908C19 17.4802 19 16.9201 19 15.8V4.2C19 3.0799 19 2.51984 18.782 2.09202C18.5903 1.71569 18.2843 1.40973 17.908 1.21799C17.4802 1 16.9201 1 15.8 1H4.2C3.0799 1 2.51984 1 2.09202 1.21799C1.71569 1.40973 1.40973 1.71569 1.21799 2.09202C1 2.51984 1 3.07989 1 4.2V15.8C1 16.9201 1 17.4802 1.21799 17.908C1.40973 18.2843 1.71569 18.5903 2.09202 18.782C2.51984 19 3.07989 19 4.2 19Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Bar({ width = 6, height = 16, stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M3.528 2.92H5.005L2.317 13H0.84L3.528 2.92Z" fill="#7A8696" />
    </svg>
  )
}

function PlusPerson({ width = 20, height = 20, stroke = '#363940', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M14.1665 5.83268H17.4998"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.8332 7.49935V4.16602"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3332 15.8335V16.6668C13.3332 17.1268 12.9598 17.5002 12.4998 17.5002H2.49984C2.03984 17.5002 1.6665 17.1268 1.6665 16.6668V15.8335V15.8202C1.6665 13.2985 4.54817 11.6602 7.49984 11.6602C10.4515 11.6602 13.3332 13.2993 13.3332 15.8202"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.55752 4.18533C10.6939 5.32175 10.6939 7.16426 9.55752 8.30069C8.4211 9.43711 6.57859 9.43711 5.44216 8.30069C4.30574 7.16426 4.30574 5.32175 5.44216 4.18533C6.57859 3.0489 8.4211 3.0489 9.55752 4.18533"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Tags2({ width = 20, height = 20, stroke = '#363940', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M6.92763 6.46577C7.05422 6.59236 7.05422 6.79761 6.92763 6.92421C6.80103 7.0508 6.59578 7.0508 6.46918 6.92421C6.34259 6.79761 6.34259 6.59236 6.46918 6.46577C6.59578 6.33917 6.80103 6.33917 6.92763 6.46577"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.03667 2.52091L8.41083 2.50007C8.85333 2.49591 9.27917 2.67091 9.5925 2.98341L17.0125 10.4067C17.6633 11.0576 17.6633 12.1134 17.0125 12.7642L12.7675 17.0117C12.1167 17.6634 11.06 17.6634 10.4092 17.0117L2.98333 9.58341C2.67417 9.27424 2.5 8.85424 2.5 8.41591V6.07257C2.5 5.63424 2.67417 5.21424 2.98333 4.90507L4.88333 3.00424C5.19 2.69757 5.60417 2.52424 6.03667 2.52091Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TagsV2({ width = 20, height = 20, fill = '#697077', stroke = '#313335', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <mask
        id="tag-edit-mask"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M6.61632 12.3164C6.39128 12.5417 6.0859 12.6685 5.76741 12.6686C5.44891 12.6688 5.14339 12.5424 4.91812 12.3173L2.34934 9.74985C2.12408 9.52469 1.99751 9.21925 1.99751 8.90075C1.99751 8.58226 2.12408 8.27682 2.34934 8.05166L6.68115 3.72186C6.93129 3.47185 7.27048 3.33142 7.62413 3.33142H10.0008C10.7375 3.33142 11.3347 3.92862 11.3347 4.66531V7.03862C11.3347 7.39202 11.1945 7.73099 10.9448 7.98108L6.61632 12.3164Z"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14.0025 5.33228V7.86493C14.0025 8.2187 13.862 8.55798 13.6118 8.80813L9.83543 12.5845"
          stroke={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#tag-edit-mask)">
        <rect width="16" height="16" fill={fill} />
      </g>
    </svg>
  )
}

function Plus2({ width = 24, height = 24, stroke = '#323232', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M12 5V19M5 12H19"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Close2({ width = 8, height = 8, stroke = '#ffffff', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 8 8" fill="none" {...props}>
      <path d="M7 1L1 7" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1 1L7 7" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Setup({ width = 24, height = 24, stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.4315 17.0019H5.56817C4.14757 17.0019 2.99609 15.8504 2.99609 14.4299V5.56817C2.99609 4.14757 4.14757 2.99609 5.56817 2.99609H18.4305C19.8521 2.99609 21.0036 4.14757 21.0036 5.56817V14.4289C21.0036 15.8504 19.8521 17.0019 18.4315 17.0019Z"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.0001 17.002L14.5003 21.0036"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.99836 17.002L9.49815 21.0036"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.14062 21.0041H15.8578"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Phone({ width = 24, height = 24, stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <rect
        x="5"
        y="3"
        width="14"
        height="18"
        rx="2"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 18.5H14.5"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BarTab({ width = 24, height = 24, stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 6 16" fill="none" {...props}>
      <path d="M3.528 2.92H5.005L2.317 13H0.84L3.528 2.92Z" fill="#7A8696" />
    </svg>
  )
}

function OrderArrows({ width = 24, height = 24, stroke = '#363940', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path
        d="M8.33203 6.66602L5.83203 4.16602L3.33203 6.66602"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83073 15.8327V4.16602"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.6641 13.332L14.1641 15.832L16.6641 13.332"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.1667 4.16602V15.8327"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function GridColumn({ width = 20, height = 20, stroke = '#363940', fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.16667 2.5H15.8333C16.7542 2.5 17.5 3.24583 17.5 4.16667V15.8333C17.5 16.7542 16.7542 17.5 15.8333 17.5H4.16667C3.24583 17.5 2.5 16.7542 2.5 15.8333V4.16667C2.5 3.24583 3.24583 2.5 4.16667 2.5Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.99992 2.5V17.5"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PointerUp({ width = 10, height = 5, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 5"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M9.16658 4.6665L4.99992 0.499838L0.833252 4.6665L9.16658 4.6665Z" fill="#7A8696" />
    </svg>
  )
}

function PointerDown({ width = 10, height = 5, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 5"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M0.833415 0.333007L5.00008 4.49967L9.16675 0.333008L0.833415 0.333007Z"
        fill="#7A8696"
      />
    </svg>
  )
}

function Kanban({ width = 20, height = 20, stroke = '#363940', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15.7714 12.5H13.3949C12.44 12.5 11.6665 12.0028 11.6665 11.3889V3.61111C11.6665 2.99722 12.44 2.5 13.3949 2.5H15.7714C16.7264 2.5 17.4998 2.99722 17.4998 3.61111V11.3889C17.4998 12.0028 16.7264 12.5 15.7714 12.5Z"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.45833 17.5H4.16667C3.24583 17.5 2.5 16.7542 2.5 15.8333V4.16667C2.5 3.24583 3.24583 2.5 4.16667 2.5H6.45833C7.37917 2.5 8.125 3.24583 8.125 4.16667V15.8333C8.125 16.7542 7.37917 17.5 6.45833 17.5Z"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function List2({ width = 20, height = 20, stroke = '#363940', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M7.0835 5.00016H17.0835"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.9165 5.00016H3.74984"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.9165 10.0002H3.74984"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.9165 15.0002H3.74984"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.0835 10.0002H17.0835"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.0835 15.0002H17.0835"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DotsGroup({ width = 24, height = 24, stroke = '#7A8696', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M18.5029 12.0002C18.5029 12.2765 18.2789 12.5004 18.0026 12.5004C17.7264 12.5004 17.5024 12.2765 17.5024 12.0002C17.5024 11.724 17.7264 11.5 18.0026 11.5C18.2789 11.5 18.5029 11.724 18.5029 12.0002"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5004 12.0002C12.5004 12.2765 12.2765 12.5004 12.0002 12.5004C11.724 12.5004 11.5 12.2765 11.5 12.0002C11.5 11.724 11.724 11.5 12.0002 11.5C12.2765 11.5 12.5004 11.724 12.5004 12.0002"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.49773 12.0002C6.49773 12.2765 6.27378 12.5004 5.99752 12.5004C5.72127 12.5004 5.49731 12.2765 5.49731 12.0002C5.49731 11.724 5.72127 11.5 5.99752 11.5C6.27378 11.5 6.49773 11.724 6.49773 12.0002"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CopyDuplicate({ width = 21, height = 21, stroke = '#7A8696', fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.8335 5.5V12.1667C5.8335 13.5474 6.95278 14.6667 8.3335 14.6667H15.0002C16.3809 14.6667 17.5002 13.5474 17.5002 12.1667V5.5C17.5002 4.11929 16.3809 3 15.0002 3H8.3335C6.95278 3 5.8335 4.11929 5.8335 5.5Z"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.1667 14.6663V15.4997C14.1667 16.8804 13.0474 17.9997 11.6667 17.9997H5C3.61929 17.9997 2.5 16.8804 2.5 15.4997V8.83301C2.5 7.4523 3.61929 6.33301 5 6.33301H5.83333"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.6672 10.5003V7.16699"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 8.83268H13.3333"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Info({ width = 16, height = 16, fill = 'none', stroke = '#7A8696', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 14V14C4.686 14 2 11.314 2 8V8C2 4.686 4.686 2 8 2V2C11.314 2 14 4.686 14 8V8C14 11.314 11.314 14 8 14Z"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.99966 5.33317C7.90766 5.33317 7.83299 5.40784 7.83366 5.49984C7.83366 5.59184 7.90833 5.6665 8.00033 5.6665C8.09233 5.6665 8.16699 5.59184 8.16699 5.49984C8.16699 5.40784 8.09233 5.33317 7.99966 5.33317"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00033 8V11.3333"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Graphic({ width = 20, height = 20, stroke = '#363940', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill={fill} {...props}>
      <path
        d="M7.5 14.1668V6.66683C7.5 6.20683 7.87333 5.8335 8.33333 5.8335H12.5V14.1668"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 5.83333V3.33333C12.5 2.87333 12.8733 2.5 13.3333 2.5H16.6667C17.1267 2.5 17.5 2.87333 17.5 3.33333V13.3333C17.5 13.7933 17.1267 14.1667 16.6667 14.1667H3.33333C2.87333 14.1667 2.5 13.7933 2.5 13.3333V10C2.5 9.54 2.87333 9.16667 3.33333 9.16667H7.5"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 17.5002H17.5"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Union({ width = 4, height = 12, fill = 'none', ...props }) {
  return (
    <svg
      width="4"
      height="12"
      viewBox="0 0 4 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.91602 0H0.916016V10.9089V10.9091H0.916219L2.41602 11.9998L3.91581 10.9091H3.91602V10.9089V0Z"
        fill="#3F11F5"
      />
    </svg>
  )
}

function Polygon({ width = 14, height = 13, fill = 'white', stroke = '#D7DDE6', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 14 13"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g filter="url(#filter0_d)">
        <path d="M2.5 1.66987L11.1603 1.66987L6.83013 9.16987L2.5 1.66987Z" fill={fill} />
        <path
          d="M6.83013 8.16987L3.36602 2.16987L10.2942 2.16987L6.83013 8.16987Z"
          stroke={stroke}
        />
      </g>
      <defs>
        <filter
          id="filter0_d"
          x="0.5"
          y="0.669922"
          width="12.6602"
          height="11.5"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="1" />
          <feGaussianBlur stdDeviation="1" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.0627451 0 0 0 0 0.0941176 0 0 0 0 0.156863 0 0 0 0.05 0"
          />
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
          <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
        </filter>
      </defs>
    </svg>
  )
}

function File({ width = 52, height = 52, stroke = '#1D0092', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 52 52" fill="none" {...props}>
      <path
        d="M30.3337 4.91736V13.8669C30.3337 15.0803 30.3337 15.687 30.5698 16.1505C30.7775 16.5582 31.109 16.8897 31.5167 17.0974C31.9802 17.3335 32.5869 17.3335 33.8003 17.3335H42.7498M30.3337 36.8334H17.3337M34.667 28.1667H17.3337M43.3337 21.6412V37.2667C43.3337 40.9071 43.3337 42.7272 42.6252 44.1176C42.002 45.3407 41.0077 46.3351 39.7846 46.9583C38.3942 47.6667 36.574 47.6667 32.9337 47.6667H19.067C15.4267 47.6667 13.6065 47.6667 12.2161 46.9583C10.993 46.3351 9.99863 45.3407 9.37545 44.1176C8.66699 42.7272 8.66699 40.907 8.66699 37.2667V14.7334C8.66699 11.093 8.66699 9.27286 9.37545 7.88244C9.99863 6.65938 10.993 5.66501 12.2161 5.04183C13.6065 4.33337 15.4267 4.33337 19.067 4.33337H26.0258C27.6157 4.33337 28.4106 4.33337 29.1587 4.51297C29.8219 4.6722 30.4559 4.93483 31.0375 5.29121C31.6935 5.69318 32.2556 6.25528 33.3797 7.37946L40.2876 14.2873C41.4118 15.4115 41.9738 15.9736 42.3758 16.6295C42.7322 17.2111 42.9948 17.8451 43.1541 18.5084C43.3337 19.2564 43.3337 20.0514 43.3337 21.6412Z"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AddPlus({ width = 52, height = 52, stroke = '#1D0092', fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M5.66699 7.00046H8.33477"
        stroke="#61666D"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.00046 8.33477V5.66699"
        stroke="#61666D"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.1169 12.2214L12.4175 10.9208C12.7923 10.546 13.003 10.0371 13.003 9.50626V3.66582C13.003 2.19254 11.8085 0.998047 10.3353 0.998047H3.66582C2.19254 0.998047 0.998047 2.19254 0.998047 3.66582V10.3353C0.998047 11.8085 2.19254 13.003 3.66582 13.003H9.23014C9.93777 13.003 10.6161 12.7223 11.1169 12.2214Z"
        stroke="#61666D"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.00098 13.0026V10.3349C9.00098 9.59789 9.59789 9.00098 10.3349 9.00098H13.0026"
        stroke="#61666D"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SaveEdit({ width = 52, height = 52, stroke = '#1D0092', fill = 'none', ...props }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M16.6692 7.49915V6.29895C16.6692 5.88117 16.5032 5.48049 16.2078 5.18507L13.9813 2.9586C13.6858 2.66309 13.285 2.49707 12.8671 2.49707H4.16394C3.24309 2.49707 2.49658 3.24357 2.49658 4.16443V15.0023C2.49658 15.9231 3.24309 16.6696 4.16394 16.6696H8.33235"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.4954 2.49707V5.936C12.4953 6.33882 12.1688 6.66533 11.766 6.66547H7.38914C6.98632 6.66533 6.65982 6.33882 6.65967 5.936V2.49707"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83161 16.6694V11.9392C5.82513 11.3615 6.26812 10.878 6.84414 10.834H11.6674"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.5513 17.2615L18.0947 12.7181C18.2496 12.5635 18.3367 12.3536 18.3367 12.1347C18.3367 11.9159 18.2496 11.706 18.0947 11.5514L16.7853 10.242C16.6307 10.0871 16.4208 10 16.2019 10C15.983 10 15.7731 10.0871 15.6185 10.242L11.0751 14.7853C10.9203 14.9399 10.8334 15.1497 10.8335 15.3684V17.5031H12.9682C13.187 17.5032 13.3967 17.4163 13.5513 17.2615Z"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Film({ width = 15, height = 15, stroke = 'white', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 15 15" fill="none" {...props}>
      <path
        d="M7.04721 12.9193V1.17444M4.11101 12.9193V9.98305M4.11101 4.11064V1.17444M9.98342 12.9193V9.98305M9.98342 4.11064V1.17444M1.1748 4.11064H12.9196M1.1748 9.98305H12.9196M12.9196 10.1005V3.9932C12.9196 3.00654 12.9196 2.51321 12.7276 2.13636C12.5587 1.80487 12.2892 1.53536 11.9577 1.36645C11.5809 1.17444 11.0875 1.17444 10.1009 1.17444L3.99356 1.17444C3.0069 1.17444 2.51358 1.17444 2.13672 1.36646C1.80523 1.53536 1.53572 1.80487 1.36682 2.13636C1.1748 2.51321 1.1748 3.00654 1.1748 3.9932L1.1748 10.1005C1.1748 11.0872 1.17481 11.5805 1.36682 11.9573C1.53572 12.2888 1.80523 12.5583 2.13672 12.7272C2.51358 12.9193 3.0069 12.9193 3.99356 12.9193H10.1009C11.0875 12.9193 11.5809 12.9193 11.9577 12.7272C12.2892 12.5583 12.5587 12.2888 12.7276 11.9573C12.9196 11.5805 12.9196 11.0872 12.9196 10.1005Z"
        stroke={stroke}
        strokeWidth="0.880862"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Folder({ width = 66, height = 57, fill = '#F0F2F8', ...props }) {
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

function Folder2({ width = 26, height = 22, fill = '#343330', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 26 22"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M24 4.00001H13.4137L10 0.58626C9.81496 0.399734 9.59468 0.251852 9.35198 0.151209C9.10928 0.0505661 8.84899 -0.000829299 8.58625 1.01187e-05H2C1.46957 1.01187e-05 0.960859 0.210724 0.585786 0.585796C0.210714 0.960869 0 1.46958 0 2.00001V20.0775C0.000661488 20.5872 0.203422 21.0758 0.563818 21.4362C0.924213 21.7966 1.41282 21.9993 1.9225 22H24.1112C24.612 21.9993 25.092 21.8001 25.4461 21.4461C25.8001 21.092 25.9993 20.612 26 20.1113V6.00001C26 5.46958 25.7893 4.96087 25.4142 4.5858C25.0391 4.21072 24.5304 4.00001 24 4.00001ZM2 2.00001H8.58625L10.5863 4.00001H2V2.00001ZM24 20H2V6.00001H24V20Z"
        fill={fill}
      />
    </svg>
  )
}

function FolderLines({ width = 40, height = 40, stroke = '#363940', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 40 40" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M31.6709 11.5632H20.8814C20.3274 11.5635 19.8095 11.2885 19.4992 10.8295L17.1649 7.38978C16.8535 6.93268 16.3357 6.65974 15.7827 6.66114H8.32789C6.48617 6.66114 4.99316 8.15415 4.99316 9.99586V30.0042C4.99316 31.8459 6.48617 33.3389 8.32789 33.3389H31.6709C33.5127 33.3389 35.0057 31.8459 35.0057 30.0042V14.8979C35.0057 13.0562 33.5127 11.5632 31.6709 11.5632Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.99316 16.4653H15.7827C16.334 16.465 16.8495 16.1923 17.1599 15.7366L19.4942 12.2935C19.8045 11.8368 20.3209 11.5633 20.8731 11.5632"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FolderMini({ width = 18, height = 18, stroke = '#363940', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.2521 5.20336H9.3968C9.14749 5.20349 8.9144 5.07977 8.77479 4.87322L7.72435 3.32533C7.58423 3.11963 7.35123 2.99681 7.10234 2.99744H3.7477C2.91892 2.99744 2.24707 3.66929 2.24707 4.49806V13.5018C2.24707 14.3306 2.91892 15.0024 3.7477 15.0024H14.2521C15.0808 15.0024 15.7527 14.3306 15.7527 13.5018V6.70399C15.7527 5.87521 15.0808 5.20336 14.2521 5.20336Z"
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.24707 7.40929H7.10234C7.35043 7.40917 7.58243 7.28644 7.7221 7.0814L8.77254 5.53201C8.91219 5.32647 9.14455 5.2034 9.39305 5.20337"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FolderArrow({ width = 18, height = 18, stroke = '#363940', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill="none" {...props}>
      <path
        d="M5 12.5L6.66667 14.1667L5 15.8333"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 14.1667H6.66667"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.16667 16.6666H15.8333C16.7538 16.6666 17.5 15.9204 17.5 14.9999V7.44992C17.5 6.52944 16.7538 5.78325 15.8333 5.78325H10.441C10.1651 5.78325 9.90714 5.64675 9.75197 5.41869L8.58113 3.69781C8.42596 3.46974 8.16797 3.33324 7.89212 3.33325H4.16667C3.24619 3.33325 2.5 4.07944 2.5 4.99992V9.99992"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FolderEdit({ width = 32, height = 32, fill = 'none', ...props }) {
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

function Zip({ width = 14, height = 14, stroke = 'white', fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 14 14" fill="none" {...props}>
      <path
        d="M7.25391 9.93949H8.16097"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.34668 10.8147H7.25374"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.25374 9.06425H6.34668"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.25353 4.979V12.5655"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.25391 8.18876H8.16097"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.25374 7.31327H6.34668"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.25391 6.43803H8.16097"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.25382 4.979V4.979C6.83104 4.979 6.42835 4.80487 6.14692 4.5004C5.86549 4.19592 5.73205 3.79002 5.78014 3.38467L5.91439 2.25311C5.96693 1.81122 6.3545 1.4776 6.8154 1.47754H7.69223C8.15313 1.4776 8.5407 1.81122 8.59325 2.25311L8.72749 3.38467C8.77558 3.79002 8.64214 4.19592 8.36071 4.5004C8.07928 4.80487 7.6766 4.979 7.25382 4.979Z"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.96066 2.06104H4.22938C2.8935 2.06104 1.81055 3.10614 1.81055 4.39534V10.2311C1.81055 11.5203 2.8935 12.5654 4.22938 12.5654H10.2765C11.6124 12.5654 12.6953 11.5203 12.6953 10.2311V4.39534C12.6953 3.10614 11.6124 2.06104 10.2765 2.06104H8.54579"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Code2({ width = 15, height = 15, fill = 'none', stroke = 'white', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 15 15" fill="none" {...props}>
      <path
        d="M8.3296 2.35474L6.17773 11.6881"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.8799 4.68823L13.2977 7.02157L10.8799 9.3549"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.62681 9.3549L1.20898 7.02157L3.62681 4.68823"
        stroke={stroke}
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DoubleArrows({ width = 16, height = 16, fill = 'none', stroke = '#363940', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <path
        d="M6.66699 5.33337L4.66699 3.33337L2.66699 5.33337"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66732 12.6667V3.33337"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.33398 10.6667L11.334 12.6667L13.334 10.6667"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3333 3.33337V12.6667"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ListIcon({ width = 16, height = 16, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <path
        d="M5.66699 3.99996H13.667"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.33301 3.99996H2.99967"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.33301 7.99996H2.99967"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.33301 12H2.99967"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.66699 7.99996H13.667"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.66699 12H13.667"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Tag({ width = 24, height = 24, fill = 'none', stroke = '#006124', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M13.8087 5.19072C13.9538 5.33578 13.9538 5.57088 13.8087 5.71594C13.6637 5.861 13.4286 5.861 13.2835 5.71594C13.1384 5.57088 13.1384 5.33578 13.2835 5.19072C13.4296 5.04566 13.6637 5.04566 13.8087 5.19072"
        stroke="#006124"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.0766 10.284L17.3862 8.97442C17.7813 8.57825 18.0034 8.04403 18.0034 7.4858V3.09897C18.0034 1.93749 17.062 0.996094 15.8985 0.996094H11.5117C10.9545 0.996094 10.4193 1.21819 10.0261 1.61235L1.61259 10.0259C0.791246 10.8472 0.791246 12.1788 1.61259 13.0001L5.99942 17.3869C6.82076 18.2083 8.15231 18.2083 8.97365 17.3869L10.2842 16.0764"
        stroke="#006124"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.2527 13.626L14.0638 15.8149L12.7512 14.5013"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5019 19.0038C12.0158 19.0038 10 16.9879 10 14.5019C10 12.0669 12.0709 9.998 14.5049 10C16.9899 10.002 19.0037 12.0168 19.0037 14.5019C19.0037 16.9879 16.9889 19.0038 14.5019 19.0038"
        stroke="#006124"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckBadge({ width = 15, height = 16, fill = '#B7C2D2', stroke = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 15 16" stroke="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.70026 3.09122C5.18256 3.05273 5.64043 2.86308 6.00868 2.54925C6.86803 1.81692 8.13195 1.81692 8.9913 2.54925C9.35955 2.86308 9.81742 3.05273 10.2997 3.09122C11.4252 3.18103 12.319 4.07477 12.4087 5.20026C12.4473 5.68256 12.6369 6.14043 12.9508 6.50868C13.6831 7.36803 13.6831 8.63195 12.9508 9.4913C12.6369 9.85955 12.4473 10.3174 12.4087 10.7997C12.319 11.9252 11.4252 12.819 10.2997 12.9087C9.81742 12.9473 9.35955 13.1369 8.9913 13.4508C8.13195 14.1831 6.86803 14.1831 6.00868 13.4508C5.64043 13.1369 5.18256 12.9473 4.70026 12.9087C3.57477 12.819 2.68103 11.9252 2.59122 10.7997C2.55273 10.3174 2.36308 9.85955 2.04925 9.4913C1.31692 8.63195 1.31692 7.36803 2.04925 6.50868C2.36308 6.14043 2.55273 5.68256 2.59122 5.20026C2.68103 4.07477 3.57477 3.18103 4.70026 3.09122ZM10.2803 7.03033C10.5732 6.73743 10.5732 6.26256 10.2803 5.96967C9.98745 5.67678 9.51255 5.67678 9.21967 5.96967L6.75 8.43935L5.78033 7.46967C5.48743 7.17677 5.01256 7.17677 4.71967 7.46967C4.42678 7.76256 4.42678 8.23745 4.71967 8.53032L6.21967 10.0303C6.51256 10.3232 6.98743 10.3232 7.28033 10.0303L10.2803 7.03033Z"
        fill={fill}
      />
    </svg>
  )
}

function ErrorBadge({ width = 15, height = 16, fill = '#E4403B', stroke = 'white', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 15 16" stroke="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.70026 3.73673C5.18256 3.69824 5.64043 3.50858 6.00868 3.19476C6.86803 2.46242 8.13195 2.46242 8.9913 3.19476C9.35955 3.50858 9.81742 3.69824 10.2997 3.73673C11.4252 3.82654 12.319 4.72028 12.4087 5.84576C12.4473 6.32807 12.6369 6.78593 12.9508 7.15419C13.6831 8.01354 13.6831 9.27746 12.9508 10.1368C12.6369 10.5051 12.4473 10.9629 12.4087 11.4453C12.319 12.5707 11.4252 13.4645 10.2997 13.5543C9.81742 13.5928 9.35955 13.7824 8.9913 14.0963C8.13195 14.8286 6.86803 14.8286 6.00868 14.0963C5.64043 13.7824 5.18256 13.5928 4.70026 13.5543C3.57477 13.4645 2.68103 12.5707 2.59122 11.4453C2.55273 10.9629 2.36308 10.5051 2.04925 10.1368C1.31692 9.27746 1.31692 8.01354 2.04925 7.15419C2.36308 6.78593 2.55273 6.32807 2.59122 5.84576C2.68103 4.72028 3.57477 3.82654 4.70026 3.73673Z"
        fill={fill}
      />
      <path d="M5.50977 6.65625L9.48853 10.635" stroke="white" strokeLinecap="round" />
      <path d="M9.48828 6.65625L5.50952 10.635" stroke="white" strokeLinecap="round" />
    </svg>
  )
}

function TelegramRounded({
  width = 24,
  height = 24,
  fill = '#E4403B',
  stroke = 'white',
  ...props
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g clipPath="url(#clip0_9956_13949)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12ZM12.43 8.85893C11.2628 9.3444 8.93014 10.3492 5.43189 11.8733C4.86383 12.0992 4.56626 12.3202 4.53917 12.5363C4.49339 12.9015 4.95071 13.0453 5.57347 13.2411C5.65818 13.2678 5.74595 13.2954 5.83594 13.3246C6.44864 13.5238 7.27283 13.7568 7.70129 13.766C8.08994 13.7744 8.52373 13.6142 9.00264 13.2853C12.2712 11.079 13.9584 9.96381 14.0643 9.93977C14.139 9.92281 14.2426 9.90148 14.3128 9.96385C14.3829 10.0262 14.376 10.1443 14.3686 10.176C14.3233 10.3691 12.5281 12.0381 11.5991 12.9018C11.3095 13.171 11.1041 13.362 11.0621 13.4056C10.968 13.5033 10.8721 13.5958 10.78 13.6846C10.2108 14.2333 9.78391 14.6448 10.8036 15.3168C11.2936 15.6397 11.6858 15.9067 12.077 16.1731C12.5042 16.4641 12.9303 16.7543 13.4816 17.1157C13.6221 17.2077 13.7562 17.3034 13.8869 17.3965C14.3841 17.751 14.8307 18.0694 15.3826 18.0186C15.7032 17.9891 16.0345 17.6876 16.2027 16.7884C16.6002 14.6631 17.3816 10.0585 17.5622 8.16097C17.578 7.99473 17.5581 7.78197 17.5422 7.68857C17.5262 7.59518 17.4928 7.46211 17.3714 7.3636C17.2276 7.24694 17.0056 7.22234 16.9064 7.22408C16.455 7.23203 15.7626 7.47282 12.43 8.85893Z"
          fill="#18A5EE"
        />
      </g>
      <defs>
        <clipPath id="clip0_9956_13949">
          <rect width="24" height="24" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

function WhatsappRounded({
  width = 24,
  height = 24,
  fill = '#E4403B',
  stroke = 'white',
  ...props
}) {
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
        d="M0 24L1.687 17.837C0.645998 16.033 0.0989998 13.988 0.0999998 11.891C0.103 5.335 5.43799 0 11.993 0C15.174 0.001 18.16 1.24 20.406 3.488C22.6509 5.736 23.8869 8.724 23.8859 11.902C23.8829 18.459 18.548 23.794 11.993 23.794C10.003 23.793 8.04198 23.294 6.30499 22.346L0 24ZM6.59698 20.193C8.27298 21.188 9.87298 21.784 11.989 21.785C17.437 21.785 21.875 17.351 21.878 11.9C21.88 6.438 17.463 2.01 11.997 2.008C6.54498 2.008 2.11 6.442 2.108 11.892C2.107 14.117 2.75899 15.783 3.85399 17.526L2.85499 21.174L6.59698 20.193ZM17.984 14.729C17.91 14.605 17.712 14.531 17.414 14.382C17.117 14.233 15.656 13.514 15.383 13.415C15.111 13.316 14.913 13.266 14.714 13.564C14.516 13.861 13.946 14.531 13.773 14.729C13.6 14.927 13.426 14.952 13.129 14.803C12.832 14.654 11.874 14.341 10.739 13.328C9.85598 12.54 9.25898 11.567 9.08598 11.269C8.91298 10.972 9.06798 10.811 9.21598 10.663C9.34998 10.53 9.51298 10.316 9.66198 10.142C9.81298 9.97 9.86198 9.846 9.96198 9.647C10.061 9.449 10.012 9.275 9.93698 9.126C9.86198 8.978 9.26798 7.515 9.02098 6.92C8.77898 6.341 8.53398 6.419 8.35198 6.41L7.78198 6.4C7.58398 6.4 7.26198 6.474 6.98998 6.772C6.71798 7.07 5.94999 7.788 5.94999 9.251C5.94999 10.714 7.01498 12.127 7.16298 12.325C7.31198 12.523 9.25798 15.525 12.239 16.812C12.948 17.118 13.502 17.301 13.933 17.438C14.645 17.664 15.293 17.632 15.805 17.556C16.376 17.471 17.563 16.837 17.811 16.143C18.059 15.448 18.059 14.853 17.984 14.729Z"
        fill="#3A9120"
      />
    </svg>
  )
}

function ClickmaxV2({ width = 96, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 96 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M83.4669 18.6942L88.2617 12.4752L83.7518 6.49353L86.8138 6.541L89.8284 10.4576L92.9379 6.51727H95.9999L91.3238 12.4752L95.905 18.6942H92.8429L89.7571 14.4691L86.529 18.6942H83.4669Z"
        fill="url(#paint0_linear_4513_19709)"
      />
      <path
        d="M81.0078 18.7178C80.1533 18.7178 79.5836 18.0295 79.5836 17.1749V16.8426C78.4917 18.6466 76.2842 19.4299 74.4328 19.3112C69.5193 19.0739 69.1869 11.5731 76.1893 11.6443L79.5599 11.6918V10.6948C79.5599 8.9383 78.5867 8.03631 76.7589 8.03631C74.9787 8.03631 73.9818 8.86709 73.9818 10.4812L71.5131 10.4575C71.5131 7.37168 73.9343 6.06616 76.8302 6.06616C79.7498 6.06616 82.1234 7.37168 82.1234 10.6236V16.6527C82.1234 17.1512 82.432 17.4598 82.9068 17.4598H83.0017V18.7178H81.0078ZM75.5721 17.1987C77.1862 17.08 79.5599 16.1068 79.5599 13.9942V13.472L76.2605 13.4483C72.5338 13.4008 72.5338 17.3886 75.5721 17.1987Z"
        fill="url(#paint1_linear_4513_19709)"
      />
      <path
        d="M50.82 6.51717V8.53479C51.7695 6.80201 53.0988 5.87628 54.9028 5.85254C57.0628 5.85254 58.6057 6.7308 59.4365 8.43984C60.4334 6.87322 62.0238 5.90001 63.6141 5.90001C67.317 5.85254 69.1923 7.87016 69.1923 12.1902V18.7178H66.6287V12.214C66.6287 9.65041 65.703 8.06005 63.353 8.06005C60.742 8.06005 60.1248 9.86404 60.1248 12.119V18.7178H57.5613V12.0953C57.5613 9.46052 56.6593 7.94137 54.2144 7.94137C52.1018 7.94137 50.82 9.79283 50.82 12.214V18.6941L48.2565 18.6704V6.51717H50.82Z"
        fill="url(#paint2_linear_4513_19709)"
      />
      <path
        d="M35.8411 18.718V1.88867H38.4046V11.7869L43.7691 6.54107H46.9024L42.0838 11.2409L46.8786 18.6943H43.7691L40.1849 13.1161L38.4046 14.8489V18.718H35.8411Z"
        fill="#1C2024"
      />
      <path
        d="M31.4709 14.474L33.8209 15.1386C32.9664 17.1563 31.3523 19.0552 28.1478 19.0552C23.6853 19.0552 22 15.5896 22 12.5276C22 9.46556 23.6853 6 28.1478 6C31.4472 6 33.0613 7.85146 33.8446 10.0827L31.4235 10.6761C30.925 9.25193 30.2129 8.08883 28.1478 8.08883C25.964 8.08883 24.5161 9.7504 24.5161 12.5276C24.5161 15.3048 25.9166 16.9664 28.1478 16.9664C30.0942 16.9664 30.9487 15.6608 31.4709 14.474Z"
        fill="#1C2024"
      />
      <path
        d="M17.6635 3.28892C17.6635 2.81418 17.9958 1.9834 19.1351 1.9834C20.2982 1.9834 20.6305 2.79045 20.6305 3.28892C20.6305 3.78739 20.2982 4.59444 19.1351 4.59444C17.972 4.59444 17.6635 3.76365 17.6635 3.28892ZM17.8771 18.694V6.39843H20.4406V18.694H17.8771Z"
        fill="#1C2024"
      />
      <path d="M13.3796 18.6939V0.677734H15.9432V18.6939H13.3796Z" fill="#1C2024" />
      <path
        d="M9.47095 14.4691L11.8209 15.1338C10.9664 17.1514 9.35227 19.0503 6.14781 19.0503C1.68531 19.0503 0 15.5847 0 12.5227C0 9.46068 1.68531 5.99512 6.14781 5.99512C9.44721 5.99512 11.0613 7.84658 11.8446 10.0778L9.42348 10.6712C8.925 9.24705 8.2129 8.08395 6.14781 8.08395C3.96403 8.08395 2.51609 9.74552 2.51609 12.5227C2.51609 15.2999 3.91656 16.9615 6.14781 16.9615C8.09422 16.9615 8.94874 15.656 9.47095 14.4691Z"
        fill="#1C2024"
      />
      <defs>
        <linearGradient
          id="paint0_linear_4513_19709"
          x1="47.1375"
          y1="3.74779"
          x2="96.2644"
          y2="10.7259"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#1C2024" />
          <stop offset="1" stopColor="#3C444D" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_4513_19709"
          x1="47.1375"
          y1="3.74779"
          x2="96.2644"
          y2="10.7259"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#1C2024" />
          <stop offset="1" stopColor="#3C444D" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_4513_19709"
          x1="47.1375"
          y1="3.74779"
          x2="96.2644"
          y2="10.7259"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#1C2024" />
          <stop offset="1" stopColor="#3C444D" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function ClickMaxV2Sm({ width = 30, height = 14, fill = '#1C2024', stroke = 'white', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 30 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M12.9662 9.76216C12.7476 10.2667 12.4701 10.7712 12.1338 11.2757C11.8142 11.7802 11.4022 12.2342 10.8977 12.6378C10.41 13.0414 9.82138 13.3694 9.13186 13.6216C8.44235 13.8739 7.64352 14 6.73538 14C5.42362 14 4.3389 13.773 3.48121 13.3189C2.62352 12.848 1.934 12.2679 1.41266 11.5784C0.891324 10.8721 0.52134 10.1069 0.302714 9.28288C0.100905 8.45886 0 7.69369 0 6.98739C0 6.28108 0.100905 5.51592 0.302714 4.69189C0.52134 3.86787 0.891324 3.11111 1.41266 2.42162C1.934 1.73213 2.62352 1.16036 3.48121 0.706306C4.3389 0.235435 5.42362 0 6.73538 0C7.69397 0 8.51803 0.126126 9.20754 0.378378C9.91387 0.63063 10.5109 0.958558 10.9986 1.36216C11.4863 1.76577 11.8899 2.23664 12.2095 2.77477C12.529 3.2961 12.7897 3.83423 12.9915 4.38919L9.96432 5.09549C9.82979 4.70871 9.67843 4.36396 9.51025 4.06126C9.34208 3.74174 9.13186 3.47267 8.8796 3.25405C8.62734 3.01862 8.32463 2.84204 7.97146 2.72432C7.63511 2.58979 7.22308 2.52252 6.73538 2.52252C6.14677 2.52252 5.62543 2.64024 5.17136 2.87568C4.73411 3.09429 4.36412 3.40541 4.06141 3.80901C3.75869 4.21261 3.53166 4.68348 3.3803 5.22162C3.22895 5.75976 3.15327 6.34835 3.15327 6.98739C3.15327 7.62643 3.22054 8.22342 3.35508 8.77838C3.50643 9.31652 3.73347 9.78739 4.03618 10.191C4.3389 10.5778 4.70888 10.8889 5.14613 11.1243C5.6002 11.3429 6.12995 11.4523 6.73538 11.4523C7.18945 11.4523 7.58466 11.385 7.92101 11.2504C8.27417 11.1159 8.57689 10.9393 8.82915 10.7207C9.09823 10.4853 9.32526 10.2162 9.51025 9.91351C9.69525 9.61081 9.85501 9.2997 9.98955 8.98018L12.9662 9.76216Z"
        fill={fill}
      />
      <path
        d="M18.2157 7.25348L14.036 0.762123H17.7453L21.7704 7.25348L17.5134 13.6787H13.8042L18.2157 7.25348Z"
        fill={fill}
      />
      <path
        d="M25.3291 7.18683L29.5088 13.6782H25.7996L21.7744 7.18683L26.0314 0.761657L29.7406 0.761658L25.3291 7.18683Z"
        fill={fill}
      />
    </svg>
  )
}

function SpanishFlag({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g clipPath="url(#clip0_5611_4699)">
        <path
          d="M0 10C0 11.2232 0.220039 12.395 0.621992 13.4783L10 14.3478L19.378 13.4783C19.78 12.395 20 11.2232 20 10C20 8.77683 19.78 7.60511 19.378 6.52179L10 5.65222L0.621992 6.52179C0.220039 7.60511 0 8.77683 0 10H0Z"
          fill="#FFDA44"
        />
        <path
          d="M19.3781 6.52176C17.9652 2.71379 14.2997 0 10.0001 0C5.70043 0 2.035 2.71379 0.62207 6.52176H19.3781Z"
          fill="#D80027"
        />
        <path
          d="M0.62207 13.4783C2.035 17.2862 5.70043 20 10.0001 20C14.2997 20 17.9652 17.2862 19.3781 13.4783H0.62207Z"
          fill="#D80027"
        />
      </g>
      <defs>
        <clipPath id="clip0_5611_4699">
          <rect width="20" height="20" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

function EnglishFlag({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g clipPath="url(#clip0_5611_4836)">
        <path
          d="M10 20C15.5228 20 20 15.5228 20 10C20 4.47715 15.5228 0 10 0C4.47715 0 0 4.47715 0 10C0 15.5228 4.47715 20 10 20Z"
          fill="#F0F0F0"
        />
        <path
          d="M9.56519 10.0001H20C20 9.09749 19.8796 8.22312 19.6555 7.39136H9.56519V10.0001Z"
          fill="#D80027"
        />
        <path
          d="M9.56519 4.78266H18.5322C17.9201 3.78375 17.1374 2.90083 16.2248 2.17395H9.56519V4.78266Z"
          fill="#D80027"
        />
        <path
          d="M9.99999 20.0001C12.3535 20.0001 14.5166 19.1866 16.2248 17.8262H3.77515C5.48335 19.1866 7.64651 20.0001 9.99999 20.0001Z"
          fill="#D80027"
        />
        <path
          d="M1.46772 15.2175H18.5323C19.0237 14.4156 19.4048 13.539 19.6555 12.6088H0.344482C0.595146 13.539 0.976279 14.4156 1.46772 15.2175Z"
          fill="#D80027"
        />
        <path
          d="M4.63219 1.56164H5.54348L4.69582 2.17746L5.01961 3.17391L4.17199 2.55809L3.32437 3.17391L3.60406 2.31309C2.85773 2.93477 2.20359 3.66313 1.66453 4.47469H1.95652L1.41695 4.86668C1.33289 5.00691 1.25227 5.14937 1.175 5.29395L1.43266 6.08695L0.951953 5.7377C0.832461 5.99086 0.723164 6.24973 0.624922 6.51398L0.908789 7.38773H1.95652L1.10887 8.00356L1.43266 9L0.585039 8.38418L0.0773047 8.75309C0.0264844 9.1616 0 9.57769 0 10H10C10 4.47719 10 3.82609 10 0C8.02453 0 6.18301 0.573047 4.63219 1.56164ZM5.01961 9L4.17199 8.38418L3.32437 9L3.64816 8.00356L2.80051 7.38773H3.84824L4.17199 6.39129L4.49574 7.38773H5.54348L4.69582 8.00356L5.01961 9ZM4.69582 5.09051L5.01961 6.08695L4.17199 5.47113L3.32437 6.08695L3.64816 5.09051L2.80051 4.47469H3.84824L4.17199 3.47824L4.49574 4.47469H5.54348L4.69582 5.09051ZM8.60656 9L7.75895 8.38418L6.91133 9L7.23512 8.00356L6.38746 7.38773H7.4352L7.75895 6.39129L8.0827 7.38773H9.13043L8.28277 8.00356L8.60656 9ZM8.28277 5.09051L8.60656 6.08695L7.75895 5.47113L6.91133 6.08695L7.23512 5.09051L6.38746 4.47469H7.4352L7.75895 3.47824L8.0827 4.47469H9.13043L8.28277 5.09051ZM8.28277 2.17746L8.60656 3.17391L7.75895 2.55809L6.91133 3.17391L7.23512 2.17746L6.38746 1.56164H7.4352L7.75895 0.565195L8.0827 1.56164H9.13043L8.28277 2.17746Z"
          fill="#0052B4"
        />
      </g>
      <defs>
        <clipPath id="clip0_5611_4836">
          <rect width="20" height="20" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

function BrazilFlag({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g clipPath="url(#clip0_4617_5334)">
        <path
          d="M10 20C15.5228 20 20 15.5228 20 10C20 4.47715 15.5228 0 10 0C4.47715 0 0 4.47715 0 10C0 15.5228 4.47715 20 10 20Z"
          fill="#6DA544"
        />
        <path d="M10 3.91309L18.2609 10L10 16.087L1.73914 10L10 3.91309Z" fill="#FFDA44" />
        <path
          d="M10 13.4782C11.921 13.4782 13.4782 11.921 13.4782 9.99997C13.4782 8.07899 11.921 6.52173 10 6.52173C8.07902 6.52173 6.52176 8.07899 6.52176 9.99997C6.52176 11.921 8.07902 13.4782 10 13.4782Z"
          fill="#F0F0F0"
        />
        <path
          d="M8.26087 9.78259C7.65602 9.78259 7.07231 9.87459 6.52286 10.0453C6.54719 11.9453 8.09423 13.4783 10 13.4783C11.1784 13.4783 12.2192 12.8917 12.8484 11.9951C11.772 10.6476 10.1157 9.78259 8.26087 9.78259Z"
          fill="#0052B4"
        />
        <path
          d="M13.4138 10.6664C13.4557 10.4506 13.4783 10.228 13.4783 9.99997C13.4783 8.07896 11.921 6.52173 10 6.52173C8.56668 6.52173 7.33621 7.38896 6.80371 8.62716C7.27441 8.52962 7.76176 8.47825 8.26094 8.47825C10.2811 8.47821 12.1087 9.31798 13.4138 10.6664Z"
          fill="#0052B4"
        />
      </g>
      <defs>
        <clipPath id="clip0_4617_5334">
          <rect width="20" height="20" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

function General({ width = 20, height = 20, stroke = '#FCFCFD', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path
        d="M3.125 5H16.875"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.125 10H8.75"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.125 15H10"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.375 13.75C15.7557 13.75 16.875 12.6307 16.875 11.25C16.875 9.86929 15.7557 8.75 14.375 8.75C12.9943 8.75 11.875 9.86929 11.875 11.25C11.875 12.6307 12.9943 13.75 14.375 13.75Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.1429 13.0179L18.125 15"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Folders({ width = 20, height = 20, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path
        d="M15.625 8.75V15.6945C15.625 15.7675 15.6106 15.8397 15.5827 15.9071C15.5548 15.9745 15.5139 16.0357 15.4623 16.0873C15.4107 16.1389 15.3495 16.1798 15.2821 16.2077C15.2147 16.2356 15.1425 16.25 15.0695 16.25H3.125C2.95924 16.25 2.80027 16.1842 2.68306 16.0669C2.56585 15.9497 2.5 15.7908 2.5 15.625V6.875C2.5 6.70924 2.56585 6.55027 2.68306 6.43306C2.80027 6.31585 2.95924 6.25 3.125 6.25H6.66641C6.80164 6.25 6.93322 6.29386 7.04141 6.375L9.375 8.125H15C15.1658 8.125 15.3247 8.19085 15.4419 8.30806C15.5592 8.42527 15.625 8.58424 15.625 8.75Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.625 8.75V15.6945C15.625 15.7675 15.6106 15.8397 15.5827 15.9071C15.5548 15.9745 15.5139 16.0357 15.4623 16.0873C15.4107 16.1389 15.3495 16.1798 15.2821 16.2077C15.2147 16.2356 15.1425 16.25 15.0695 16.25H3.125C2.95924 16.25 2.80027 16.1842 2.68306 16.0669C2.56585 15.9497 2.5 15.7908 2.5 15.625V6.875C2.5 6.70924 2.56585 6.55027 2.68306 6.43306C2.80027 6.31585 2.95924 6.25 3.125 6.25H6.66641C6.80164 6.25 6.93322 6.29386 7.04141 6.375L9.375 8.125H15C15.1658 8.125 15.3247 8.19085 15.4419 8.30806C15.5592 8.42527 15.625 8.58424 15.625 8.75Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 6.25V4.375C5 4.20924 5.06585 4.05027 5.18306 3.93306C5.30027 3.81585 5.45924 3.75 5.625 3.75H9.16641C9.30164 3.75 9.43322 3.79386 9.54141 3.875L11.875 5.625H17.5C17.6658 5.625 17.8247 5.69085 17.9419 5.80806C18.0592 5.92527 18.125 6.08424 18.125 6.25V13.1945C18.125 13.3419 18.0665 13.4831 17.9623 13.5873C17.8581 13.6915 17.7169 13.75 17.5695 13.75H15.625"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Funnelv2({ width = 20, height = 20, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path
        d="M2.66403 4.79531C2.5827 4.70581 2.52909 4.59464 2.50968 4.47527C2.49028 4.35591 2.50592 4.23348 2.55472 4.12283C2.60351 4.01218 2.68336 3.91806 2.78457 3.85188C2.88579 3.7857 3.00403 3.75031 3.12497 3.75H16.875C16.996 3.75001 17.1145 3.78518 17.2159 3.85124C17.3174 3.9173 17.3975 4.0114 17.4465 4.12212C17.4954 4.23283 17.5112 4.35538 17.4919 4.47489C17.4725 4.5944 17.4189 4.70571 17.3375 4.79531L11.875 10.625V15.207C11.875 15.31 11.8497 15.4113 11.8012 15.5021C11.7526 15.5928 11.6825 15.6702 11.5968 15.7273L9.09684 17.3937C9.0028 17.4565 8.89351 17.4926 8.7806 17.4981C8.66769 17.5036 8.55539 17.4784 8.45566 17.4252C8.35593 17.372 8.27251 17.2927 8.21428 17.1958C8.15604 17.0989 8.12518 16.988 8.12497 16.875V10.625L2.66403 4.79531Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Browsers({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path
        d="M14.375 6.25H3.125C2.77982 6.25 2.5 6.52982 2.5 6.875V15.625C2.5 15.9702 2.77982 16.25 3.125 16.25H14.375C14.7202 16.25 15 15.9702 15 15.625V6.875C15 6.52982 14.7202 6.25 14.375 6.25Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 6.25V4.375C5 4.20924 5.06585 4.05027 5.18306 3.93306C5.30027 3.81585 5.45924 3.75 5.625 3.75H16.875C17.0408 3.75 17.1997 3.81585 17.3169 3.93306C17.4342 4.05027 17.5 4.20924 17.5 4.375V13.125C17.5 13.2908 17.4342 13.4497 17.3169 13.5669C17.1997 13.6842 17.0408 13.75 16.875 13.75H15"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2.5 8.75H15" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function BrowserV2({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      {...props}
    >
      <mask
        id="mask0_9204_16508"
        style={{
          maskType: 'alpha',
        }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="12"
        height="13"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M9.75 10.502H2.25C1.6975 10.502 1.25 10.0545 1.25 9.50195V2.50195C1.25 1.94945 1.6975 1.50195 2.25 1.50195H9.75C10.3025 1.50195 10.75 1.94945 10.75 2.50195V9.50195C10.75 10.0545 10.3025 10.502 9.75 10.502Z"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M1.25 4.00195H10.75"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M2.75244 2.74701C2.75094 2.74701 2.74994 2.74801 2.74994 2.74951C2.74994 2.75101 2.75094 2.75201 2.75244 2.75201C2.75394 2.75201 2.75494 2.75101 2.75494 2.74951C2.75494 2.74801 2.75394 2.74701 2.75244 2.74701"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M4.02393 2.74701C4.02243 2.74701 4.02143 2.74801 4.02143 2.74951C4.02143 2.75101 4.02243 2.75201 4.02393 2.75201C4.02543 2.75201 4.02643 2.75101 4.02643 2.74951C4.02643 2.74801 4.02543 2.74701 4.02393 2.74701"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M5.29395 2.74701C5.29245 2.74701 5.29145 2.74801 5.29145 2.74951C5.29145 2.75101 5.29245 2.75201 5.29395 2.75201C5.29545 2.75201 5.29645 2.75101 5.29645 2.74951C5.29645 2.74801 5.29495 2.74701 5.29395 2.74701"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </mask>
      <g mask="url(#mask0_9204_16508)">
        <rect y="0.00195312" width="12" height="12" fill="#697077" />
      </g>
    </svg>
  )
}

function MessageTree({
  width = 20,
  height = 20,
  fill = 'none',

  ...props
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path
        d="M4.375 8.125H1.875C1.52982 8.125 1.25 8.40482 1.25 8.75V11.25C1.25 11.5952 1.52982 11.875 1.875 11.875H4.375C4.72018 11.875 5 11.5952 5 11.25V8.75C5 8.40482 4.72018 8.125 4.375 8.125Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.25 3.125H12.5C12.1548 3.125 11.875 3.40482 11.875 3.75V7.5C11.875 7.84518 12.1548 8.125 12.5 8.125H16.25C16.5952 8.125 16.875 7.84518 16.875 7.5V3.75C16.875 3.40482 16.5952 3.125 16.25 3.125Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.25 11.875H12.5C12.1548 11.875 11.875 12.1548 11.875 12.5V16.25C11.875 16.5952 12.1548 16.875 12.5 16.875H16.25C16.5952 16.875 16.875 16.5952 16.875 16.25V12.5C16.875 12.1548 16.5952 11.875 16.25 11.875Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5 10H8.75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11.875 14.375H10C9.66848 14.375 9.35054 14.2433 9.11612 14.0089C8.8817 13.7745 8.75 13.4565 8.75 13.125V6.875C8.75 6.54348 8.8817 6.22554 9.11612 5.99112C9.35054 5.7567 9.66848 5.625 10 5.625H11.875"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Wrench({ width = 20, height = 20, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path
        d="M8.12496 9.91716C7.62533 9.01298 7.41802 7.97624 7.53154 6.94946C7.64506 5.92267 8.07383 4.95626 8.75891 4.18306C9.44399 3.40986 10.3517 2.86784 11.3574 2.63151C12.363 2.39517 13.4172 2.47613 14.375 2.86325L11.25 6.24997L11.6921 8.30778L13.75 8.74997L17.1367 5.62497C17.5238 6.58273 17.6048 7.63689 17.3684 8.64253C17.1321 9.64818 16.5901 10.5559 15.8169 11.241C15.0437 11.9261 14.0773 12.3549 13.0505 12.4684C12.0237 12.5819 10.9869 12.3746 10.0828 11.875L5.70308 16.9531C5.35084 17.3053 4.8731 17.5032 4.37496 17.5032C3.87681 17.5032 3.39907 17.3053 3.04683 16.9531C2.69459 16.6009 2.4967 16.1231 2.4967 15.625C2.4967 15.1268 2.69459 14.6491 3.04683 14.2968L8.12496 9.91716Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SettingsGear({ width = 20, height = 20, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path
        d="M10 13.125C11.7259 13.125 13.125 11.7259 13.125 10C13.125 8.27411 11.7259 6.875 10 6.875C8.27411 6.875 6.875 8.27411 6.875 10C6.875 11.7259 8.27411 13.125 10 13.125Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.1601 16.1023C10.0555 16.1023 9.94999 16.1023 9.84765 16.1023L7.34374 17.5C6.36899 17.1721 5.46489 16.6632 4.6789 16L4.66952 13.1875C4.61405 13.1 4.56171 13.0117 4.51327 12.9211L2.02343 11.5031C1.82731 10.5112 1.82731 9.4904 2.02343 8.49844L4.51093 7.08438C4.56171 6.99453 4.61405 6.90547 4.66718 6.81797L4.67968 4.00547C5.46496 3.34035 6.36883 2.82957 7.34374 2.5L9.84374 3.89766C9.94843 3.89766 10.0539 3.89766 10.1562 3.89766L12.6562 2.5C13.631 2.82788 14.5351 3.33679 15.3211 4L15.3305 6.8125C15.3859 6.9 15.4383 6.98828 15.4867 7.07891L17.975 8.49609C18.1711 9.48806 18.1711 10.5088 17.975 11.5008L15.4875 12.9148C15.4367 13.0047 15.3844 13.0938 15.3312 13.1813L15.3187 15.9938C14.534 16.659 13.6307 17.17 12.6562 17.5L10.1601 16.1023Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ImagesSquare({ width = 20, height = 20, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <path d="M5.5 5.5H5H3.75C3.55109 5.5 3.36032 5.57902 3.21967 5.71967C3.07902 5.86032 3 6.05109 3 6.25V16.25C3 16.4489 3.07902 16.6397 3.21967 16.7803M5.5 5.5L3.21967 16.7803M5.5 5.5V5M5.5 5.5V5M3.21967 16.7803C3.36032 16.921 3.55109 17 3.75 17H13.75C13.9489 17 14.1397 16.921 14.2803 16.7803C14.421 16.6397 14.5 16.4489 14.5 16.25V15V14.5H15H16.25C16.4489 14.5 16.6397 14.421 16.7803 14.2803C16.921 14.1397 17 13.9489 17 13.75V3.75C17 3.55109 16.921 3.36032 16.7803 3.21967M3.21967 16.7803L16.7803 3.21967M16.7803 3.21967C16.6397 3.07902 16.4489 3 16.25 3M16.7803 3.21967L16.25 3M5.5 5V3.75C5.5 3.55109 5.57902 3.36032 5.71967 3.21967C5.86032 3.07902 6.05109 3 6.25 3H16.25M5.5 5L16.25 3M6.25 3.25H5.75V3.75V13.75V14.25H6.25H7.29453H7.50166L7.64811 14.1035L13.5316 8.21929C13.5316 8.21929 13.5316 8.21928 13.5316 8.21927C13.5316 8.21923 13.5317 8.21919 13.5317 8.21915C13.6723 8.0787 13.863 7.9998 14.0617 7.9998C14.2605 7.9998 14.4511 8.0787 14.5918 8.21918C14.5918 8.21922 14.5918 8.21926 14.5919 8.21929L15.8964 9.52387L16.75 10.3774V9.17031V3.75V3.25H16.25H6.25ZM13.75 16.75H14.25V16.25V15V14.5H13.75H6.25C6.05109 14.5 5.86032 14.421 5.71967 14.2803C5.57902 14.1397 5.5 13.9489 5.5 13.75V6.25V5.75H5H3.75H3.25V6.25V16.25V16.75H3.75H13.75ZM16.25 14.25H16.75V13.75V10.9375V10.7304L16.6036 10.5839L14.4161 8.39645L14.0625 8.04289L13.7089 8.39645L8.70895 13.3964L7.85539 14.25H9.0625H16.25ZM10.1705 7.6705L9.81694 7.31694L10.1705 7.67049C10.3278 7.51316 10.435 7.31271 10.4784 7.09448C10.5218 6.87625 10.4995 6.65005 10.4144 6.44448C10.3292 6.23891 10.185 6.06321 10 5.9396L9.72223 6.35533L10 5.9396C9.81501 5.81598 9.5975 5.75 9.375 5.75C9.07663 5.75 8.79048 5.86853 8.57951 6.0795L8.93306 6.43306L8.5795 6.07951C8.36853 6.29048 8.25 6.57663 8.25 6.875C8.25 7.0975 8.31598 7.31501 8.4396 7.50002C8.56321 7.68502 8.73891 7.82922 8.94448 7.91436C9.15005 7.99951 9.37625 8.02179 9.59448 7.97838C9.81271 7.93498 10.0132 7.82783 10.1705 7.6705ZM8.23173 6.11109L7.81599 5.83331L8.23173 6.11109C8.38282 5.88497 8.59756 5.70874 8.84881 5.60467C9.10006 5.50059 9.37653 5.47337 9.64325 5.52642C9.90997 5.57947 10.155 5.71043 10.3473 5.90273C10.5396 6.09503 10.6705 6.34003 10.7236 6.60675C10.7766 6.87347 10.7494 7.14994 10.6453 7.40119C10.5413 7.65244 10.365 7.86718 10.1389 8.01827C9.91279 8.16936 9.64695 8.25 9.375 8.25C9.01033 8.25 8.66059 8.10513 8.40273 7.84727C8.14487 7.58941 8 7.23967 8 6.875C8 6.60305 8.08064 6.33721 8.23173 6.11109Z" />
    </svg>
  )
}

function Stack({ width = 20, height = 20, fill = 'none', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 256 256"
      fill={fill}
      {...props}
    >
      <path d="M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z" />
    </svg>
  )
}

function CXLetters({ width = 16, height = 16, fill = 'none', stroke = '#323232', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 22 10"
      fill={fill}
      {...props}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9.57121 6.91337C9.41971 7.26297 9.22741 7.61258 8.99433 7.96219C8.77291 8.3118 8.48738 8.62645 8.13776 8.90614C7.79979 9.18582 7.3919 9.41307 6.91409 9.58787C6.43627 9.76268 5.8827 9.85008 5.25338 9.85008C4.34437 9.85008 3.59268 9.69276 2.99833 9.37811C2.40397 9.05181 1.92615 8.64976 1.56488 8.17196C1.2036 7.68251 0.947213 7.15227 0.79571 6.58124C0.655862 6.01021 0.585938 5.47997 0.585938 4.99052C0.585938 4.50107 0.655862 3.97083 0.79571 3.3998C0.947213 2.82877 1.2036 2.30436 1.56488 1.82656C1.92615 1.34876 2.40397 0.952538 2.99833 0.63789C3.59268 0.311588 4.34437 0.148438 5.25338 0.148438C5.91766 0.148438 6.48871 0.23584 6.96653 0.410644C7.456 0.585448 7.86972 0.812694 8.20768 1.09238C8.54565 1.37207 8.82535 1.69837 9.04678 2.07129C9.2682 2.43255 9.44884 2.80546 9.58869 3.19003L7.49096 3.67949C7.39773 3.41145 7.29284 3.17255 7.1763 2.96279C7.05976 2.74137 6.91409 2.55491 6.73927 2.40341C6.56446 2.24026 6.35469 2.1179 6.10996 2.03632C5.87688 1.9431 5.59135 1.89648 5.25338 1.89648C4.84549 1.89648 4.48422 1.97806 4.16956 2.14121C3.86655 2.2927 3.61016 2.5083 3.40039 2.78798C3.19062 3.06767 3.03329 3.39397 2.9284 3.76689C2.82351 4.1398 2.77107 4.54768 2.77107 4.99052C2.77107 5.43336 2.81769 5.84706 2.91092 6.23163C3.01581 6.60455 3.17314 6.93085 3.38291 7.21053C3.59268 7.47857 3.84907 7.69416 4.15208 7.85731C4.46674 8.00881 4.83384 8.08456 5.25338 8.08456C5.56804 8.08456 5.84191 8.03794 6.07499 7.94471C6.31973 7.85148 6.5295 7.72912 6.70431 7.57762C6.89078 7.41447 7.04811 7.22801 7.1763 7.01825C7.3045 6.80848 7.41521 6.59289 7.50844 6.37147L9.57121 6.91337Z"
        fill="white"
      />
      <path
        d="M12.8588 5.02178L9.75793 0.523438H12.5098L15.496 5.02178L12.3378 9.47426H9.58594L12.8588 5.02178Z"
        fill="white"
      />
      <path
        d="M18.1334 4.97626L21.2343 9.47461L18.4824 9.47461L15.4962 4.97626L18.6544 0.523783L21.4063 0.523784L18.1334 4.97626Z"
        fill="white"
      />
    </svg>
  )
}

function ChartBar({ width = 20, height = 16, ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M7 15V6C7 5.448 7.448 5 8 5H13V15"
        stroke="#313335"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 5V2C13 1.448 13.448 1 14 1H18C18.552 1 19 1.448 19 2V14C19 14.552 18.552 15 18 15H2C1.448 15 1 14.552 1 14V10C1 9.448 1.448 9 2 9H7"
        stroke="#313335"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Archive({ width = 24, height = 24, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill={fill} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.3333 14.5846C18.3333 16.1988 17.0308 17.5013 15.4167 17.5013C13.8025 17.5013 12.5 16.1988 12.5 14.5846C12.5 12.9705 13.8025 11.668 15.4167 11.668C17.0308 11.668 18.3333 12.9705 18.3333 14.5846Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3555 16.6468L17.4788 12.5234"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 9.16667V6.61667C17.5 5.69667 16.7542 4.95 15.8333 4.95H10.4408C10.165 4.95 9.90667 4.81333 9.75167 4.585L8.58083 2.86417C8.42583 2.63667 8.16833 2.5 7.8925 2.5H4.16667C3.24583 2.5 2.5 3.24583 2.5 4.16667V14.1667C2.5 15.0875 3.24583 15.8333 4.16667 15.8333H9.16667"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Refine({ width = 20, height = 20, stroke = '#1F2123', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 19"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M18.615 2.59174L19.2056 1.96081C19.2511 2.10572 19.2624 2.25974 19.2381 2.41073C19.2074 2.60103 19.1213 2.77807 18.9906 2.91975L18.9905 2.9197L18.9844 2.92659L18.9812 2.93016L12.6351 9.7054L12.5 9.84962V10.0472V15.2494V15.2495C12.5 15.4143 12.4594 15.5764 12.3816 15.7217C12.3039 15.8669 12.1915 15.9907 12.0544 16.082L12.0541 16.0822L9.05435 18.0826C9.05433 18.0827 9.05431 18.0827 9.05429 18.0827C8.90368 18.183 8.72867 18.2406 8.54791 18.2492C8.3779 18.2574 8.20881 18.222 8.05657 18.1467L8.77738 17.666L11.7774 15.6654L12 15.5169V15.2494V9.75274C12.0009 9.69029 12.0252 9.63043 12.0681 9.58498L12.0694 9.58361L18.615 2.59174ZM7.99998 17.25V18.1164C7.85276 18.0314 7.72947 17.9102 7.64197 17.764C7.54901 17.6087 7.49993 17.4311 7.49998 17.2501V17.25V10.0472V9.84964L7.36492 9.70543L1.01967 2.93017L1.01649 2.92659L1.01651 2.92657L1.01284 2.92252C0.882677 2.77928 0.796883 2.60135 0.76586 2.41031C0.74148 2.26017 0.751751 2.10701 0.795197 1.96236L1.38513 2.59191L7.93247 9.57894C7.97586 9.62528 7.99999 9.68639 7.99998 9.74987V9.75002V17.25ZM1.74997 1.75002H0.886903C0.965114 1.61456 1.0743 1.49886 1.2061 1.41278C1.36802 1.30702 1.55713 1.25049 1.75052 1.25002L18.25 1.25003L18.2528 1.25002C18.4454 1.24891 18.6341 1.30445 18.7953 1.40971L19.0686 0.991013L18.7953 1.40971C18.9278 1.49618 19.037 1.61307 19.1142 1.75002H18.25H1.74997Z"
        fill="white"
        stroke={stroke}
      />
    </svg>
  )
}

function FamilyTree({ width = 24, height = 24, fill = 'none', stroke = '#1F2123', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 21 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M14.2929 0.792894L13.9393 0.43934L14.2929 0.792893C14.4804 0.605357 14.7348 0.5 15 0.5H19.5C19.7652 0.5 20.0196 0.605357 20.2071 0.792892C20.3946 0.98043 20.5 1.23478 20.5 1.5V6C20.5 6.26522 20.3946 6.51957 20.2071 6.70711L20.5607 7.06066L20.2071 6.70711C20.0196 6.89464 19.7652 7 19.5 7H15C14.7348 7 14.4804 6.89464 14.2929 6.70711C14.1054 6.51957 14 6.26522 14 6V4.5V4H13.5H12C11.6685 4 11.3505 4.1317 11.1161 4.36612C10.8817 4.60054 10.75 4.91848 10.75 5.25V12.75C10.75 13.0815 10.8817 13.3995 11.1161 13.6339C11.3505 13.8683 11.6685 14 12 14H13.5H14V13.5V12C14 11.7348 14.1054 11.4804 14.2929 11.2929C14.4804 11.1054 14.7348 11 15 11H19.5C19.7652 11 20.0196 11.1054 20.2071 11.2929C20.3946 11.4804 20.5 11.7348 20.5 12V16.5C20.5 16.7652 20.3946 17.0196 20.2071 17.2071C20.0196 17.3946 19.7652 17.5 19.5 17.5H15C14.7348 17.5 14.4804 17.3946 14.2929 17.2071C14.1054 17.0196 14 16.7652 14 16.5V15V14.5H13.5H12C11.5359 14.5 11.0908 14.3156 10.7626 13.9874C10.4344 13.6592 10.25 13.2141 10.25 12.75V9.75V9.25H9.75H6.75H6.25V9.75V10.5C6.25 10.7652 6.14464 11.0196 5.95711 11.2071C5.76957 11.3946 5.51522 11.5 5.25 11.5H2.25C1.98478 11.5 1.73043 11.3946 1.54289 11.2071L1.19019 11.5598L1.54289 11.2071C1.35536 11.0196 1.25 10.7652 1.25 10.5V7.5C1.25 7.23478 1.35536 6.98043 1.54289 6.79289C1.73043 6.60536 1.98478 6.5 2.25 6.5H5.25C5.51522 6.5 5.76957 6.60536 5.95711 6.79289C6.14464 6.98043 6.25 7.23478 6.25 7.5V8.25V8.75H6.75H9.75H10.25V8.25V5.25C10.25 4.78587 10.4344 4.34075 10.7626 4.01256C11.0908 3.68437 11.5359 3.5 12 3.5H13.5H14V3V1.5C14 1.23478 14.1054 0.98043 14.2929 0.792894ZM5.25 11H5.75V10.5V7.5V7H5.25H2.25H1.75V7.5V10.5V11H2.25H5.25ZM15 11.5H14.5V12V16.5V17H15H19.5H20V16.5V12V11.5H19.5H15ZM15 1H14.5V1.5V6V6.5H15H19.5H20V6V1.5V1H19.5H15Z"
        fill="white"
        stroke={stroke}
      />
    </svg>
  )
}

function Package({ width = 24, height = 24, fill = '#B9BBC6', stroke = '#1F2123', ...props }) {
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
        d="M12.4782 2.12504L12.48 2.12603L20.73 6.64009C20.8873 6.72619 21.0186 6.85301 21.1101 7.00729C21.2016 7.1615 21.2499 7.33747 21.25 7.51677C21.25 7.51684 21.25 7.5169 21.25 7.51697L21.25 16.4809C21.25 16.4812 21.25 16.4814 21.25 16.4817C21.2495 16.6605 21.201 16.8358 21.1097 16.9896C21.0182 17.1435 20.8871 17.27 20.73 17.3559L20.7299 17.356L12.4799 21.8719L12.4782 21.8729C12.3318 21.9538 12.1673 21.9962 12 21.9962C11.8327 21.9962 11.6682 21.9538 11.5218 21.8729L11.5201 21.8719L3.27008 17.356L3.27 17.3559C3.11293 17.27 2.98181 17.1435 2.89034 16.9896C2.79896 16.8358 2.7505 16.6603 2.75 16.4815V7.51646C2.7505 7.33759 2.79896 7.16213 2.89034 7.00836C2.98181 6.85444 3.11293 6.72791 3.27 6.64197L3.27008 6.64192L11.5201 2.12599L11.5218 2.12503C11.6682 2.04414 11.8327 2.00171 12 2.00171C12.1673 2.00171 12.3318 2.04414 12.4782 2.12504ZM12.2402 2.56136L12.0001 2.42986L11.7599 2.5613L8.96806 4.08942L8.16693 4.52792L8.96797 4.96657L16.5008 9.09157L16.7409 9.22307L16.9811 9.09158L19.772 7.56346L20.5729 7.12495L19.7721 6.68636L12.2402 2.56136ZM11.7598 11.6884L12 11.8199L12.2401 11.6885L15.4182 9.94847L16.2192 9.50997L15.4183 9.07136L7.88643 4.94636L7.64629 4.81484L7.40614 4.94632L4.22801 6.68632L3.42709 7.12482L4.22795 7.56343L11.7598 11.6884ZM3.99003 7.99878L3.25 7.5938V8.4374V16.483V16.7795L3.51009 16.9217L11.0101 21.0233L11.75 21.4279V20.5846V12.5418V12.2454L11.49 12.1032L3.99003 7.99878ZM20.4901 16.9179L20.75 16.7756V16.4793V16.4783V8.4374V7.59292L20.0096 7.999L17.0096 9.64431L16.75 9.78667V10.0827V14.2499C16.75 14.3162 16.7237 14.3798 16.6768 14.4267C16.6299 14.4736 16.5663 14.4999 16.5 14.4999C16.4337 14.4999 16.3701 14.4736 16.3232 14.4267C16.2763 14.3798 16.25 14.3162 16.25 14.2499V10.904V10.0604L15.51 10.4653L12.51 12.1069L12.25 12.2492V12.5455V20.5846V21.4283L12.9901 21.0232L20.4901 16.9179Z"
        fill={fill}
        stroke={stroke}
      />
    </svg>
  )
}

function Faders({ width = 20, height = 20, stroke = '#1C2024', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M4.375 12.5C5.41053 12.5 6.25 11.6605 6.25 10.625C6.25 9.58947 5.41053 8.75 4.375 8.75C3.33947 8.75 2.5 9.58947 2.5 10.625C2.5 11.6605 3.33947 12.5 4.375 12.5Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 8.75C11.0355 8.75 11.875 7.91053 11.875 6.875C11.875 5.83947 11.0355 5 10 5C8.96447 5 8.125 5.83947 8.125 6.875C8.125 7.91053 8.96447 8.75 10 8.75Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.625 15C16.6605 15 17.5 14.1605 17.5 13.125C17.5 12.0895 16.6605 11.25 15.625 11.25C14.5895 11.25 13.75 12.0895 13.75 13.125C13.75 14.1605 14.5895 15 15.625 15Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.375 3.125V8.75"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.625 3.125V11.25"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 3.125V5"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.375 12.5V16.875"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.625 15V16.875"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 8.75V16.875"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function EmailRounded({ width = 24, height = 24, fill = 'none', stroke = '#0000FF', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.63698 5.33533H19.364C20.268 5.33533 21.001 6.06833 21.001 6.97233V17.6083C21.001 18.5123 20.268 19.2443 19.365 19.2443H4.63698C3.73398 19.2453 3.00098 18.5123 3.00098 17.6083V6.97233C3.00098 6.06833 3.73398 5.33533 4.63698 5.33533Z"
        stroke="#313335"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.11987 6.36532L10.8139 11.8683C11.5089 12.3653 12.4429 12.3663 13.1389 11.8703L20.8769 6.35132"
        stroke="#313335"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Pause({ width = 24, height = 24, ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M11.6667 12.5V7.5"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.33366 12.5V7.5"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.5 10V10C17.5 14.1425 14.1425 17.5 10 17.5V17.5C5.8575 17.5 2.5 14.1425 2.5 10V10C2.5 5.8575 5.8575 2.5 10 2.5V2.5C14.1425 2.5 17.5 5.8575 17.5 10Z"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Thunder({ height = 18, width = 18, ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.48207 2.41797L3.47339 10.4617H8.77495L8.06783 15.5805L14.0765 7.53672H8.77495L9.48207 2.41797Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Switch({ height = 16, width = 17, ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 18 18" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.6667 11.8337H5.33333C3.49267 11.8337 2 10.341 2 8.50033V8.50033C2 6.65966 3.49267 5.16699 5.33333 5.16699H10.6667C12.5073 5.16699 14 6.65966 14 8.50033V8.50033C14 10.341 12.5073 11.8337 10.6667 11.8337Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.27614 7.55752C6.79684 8.07822 6.79684 8.92244 6.27614 9.44314C5.75545 9.96384 4.91122 9.96384 4.39052 9.44314C3.86983 8.92244 3.86983 8.07822 4.39052 7.55752C4.91122 7.03682 5.75544 7.03682 6.27614 7.55752"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Credit({ width = 24, height = 25, ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 25" fill="none" {...props}>
      <path d="M3 9.86719H21" stroke="#313335" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.57 13.8672H7" stroke="#1C2024" strokeLinecap="round" strokeLinejoin="round" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 19.8672H6C4.343 19.8672 3 18.5242 3 16.8672V8.86719C3 7.21019 4.343 5.86719 6 5.86719H18C19.657 5.86719 21 7.21019 21 8.86719V16.8672C21 18.5242 19.657 19.8672 18 19.8672Z"
        stroke="#313335"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
export function UnorderedList({ ...props }: IconProps) {
  return (
    <svg
      width={props.width}
      height={props.height}
      fill="currentColor"
      viewBox="0 0 24 24"
      {...props}
    >
      <path d="M4 10.5C3.2 10.5 2.5 11.2 2.5 12C2.5 12.8 3.2 13.5 4 13.5C4.8 13.5 5.5 12.8 5.5 12C5.5 11.2 4.8 10.5 4 10.5ZM4 5.5C3.2 5.5 2.5 6.2 2.5 7C2.5 7.8 3.2 8.5 4 8.5C4.8 8.5 5.5 7.8 5.5 7C5.5 6.2 4.8 5.5 4 5.5ZM4 15.5C3.2 15.5 2.5 16.2 2.5 17C2.5 17.8 3.2 18.5 4 18.5C4.8 18.5 5.5 17.8 5.5 17C5.5 16.2 4.8 15.5 4 15.5ZM7.5 6V8H21.5V6H7.5ZM7.5 18H21.5V16H7.5V18ZM7.5 13H21.5V11H7.5V13Z" />
    </svg>
  )
}

function Undo({ width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      stroke="currentColor"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      {...props}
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

function Redo({ className, width = 24, height = 28, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      stroke="currentColor"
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

function TextIcon({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M6 8.25c0-.699 0-1.048.114-1.324a1.5 1.5 0 01.812-.812C7.202 6 7.551 6 8.25 6h7.5c.699 0 1.048 0 1.324.114a1.5 1.5 0 01.812.812C18 7.202 18 7.551 18 8.25M9.75 18h4.5M12 6v12"
      />
    </svg>
  )
}

function ImageIcon({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M6.405 18.546l4.948-4.947c.297-.297.445-.446.616-.502a.75.75 0 01.464 0c.171.056.32.205.617.502l4.914 4.914m-4.263-4.263l2.152-2.152c.297-.296.445-.445.616-.5a.75.75 0 01.464 0c.171.055.32.204.617.5L19.7 14.25m-9-4.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm-2.4 9h7.8c1.26 0 1.89 0 2.372-.245a2.25 2.25 0 00.983-.983c.245-.482.245-1.112.245-2.372v-6.3c0-1.26 0-1.89-.245-2.371a2.25 2.25 0 00-.983-.984C17.99 5.25 17.36 5.25 16.1 5.25h-7.8c-1.26 0-1.89 0-2.371.245a2.25 2.25 0 00-.984.984c-.245.48-.245 1.11-.245 2.371v6.3c0 1.26 0 1.89.245 2.371.216.424.56.768.984.984.481.245 1.111.245 2.371.245z"
      />
    </svg>
  )
}

function ButtonCursor({ ...props }: IconProps) {
  return (
    <svg
      width="18"
      height="18"
      fill="none"
      viewBox="0 0 18 18"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.125"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M10.25 13.891h2.655a.6.6 0 00.422-1.027l-4.801-4.74a.6.6 0 00-1.022.427v6.6a.6.6 0 001.02.43l1.726-1.69z"
        clipRule="evenodd"
      />
      <path d="M5.251 9.75h-1.5a1.5 1.5 0 01-1.501-1.5V3.748a1.5 1.5 0 011.5-1.5h10.505a1.5 1.5 0 011.5 1.5V8.25a1.5 1.5 0 01-1.5 1.5h-.75" />
    </svg>
  )
}

function PageDivider({ ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      fill="none"
      viewBox="0 0 18 18"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.125"
      {...props}
    >
      <path d="M3 14.625v-1.5C3 12.504 3.504 12 4.125 12h9.75c.621 0 1.125.504 1.125 1.125v1.5" />
      <path d="M14.25 9H3.75" />
      <path d="M15 3.375v1.5C15 5.496 14.496 6 13.875 6h-9.75A1.125 1.125 0 013 4.875v-1.5" />
    </svg>
  )
}

export function TextLeft({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M3 18h6v-2H3v2zm0-7v2h12v-2H3zm0-5v2h18V6H3z" />
    </svg>
  )
}

export function TextCenter({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M9 18h6v-2H9v2zm-3-7v2h12v-2H6zM3 6v2h18V6H3z" />
    </svg>
  )
}

export function TextRight({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M15 18H21V16H15V18ZM9 11V13H21V11H9ZM3 6V8H21V6H3Z" />
    </svg>
  )
}

export function TextJustify({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M3 18H21V16H3V18ZM3 11V13H21V11H3ZM3 6V8H21V6H3Z" />
    </svg>
  )
}

export function BoldTextIcon({ ...props }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      stroke="currentColor"
      strokeWidth="1.25"
      fillRule="evenodd"
      clipRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      {...props}
    >
      <path d="M5.83203 5H10.7279C12.1086 5 13.2279 6.11929 13.2279 7.5V7.5C13.2279 8.88071 12.1086 10 10.7279 10H5.83203V5Z" />
      <path d="M5.83203 10H11.6654C13.0461 10 14.1654 11.1193 14.1654 12.5V12.5C14.1654 13.8807 13.0461 15 11.6654 15H5.83203V10Z" />
    </svg>
  )
}

export function ItalicTextIcon({ ...props }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      {...props}
    >
      <path d="M11.25 5L8.75 15" />
      <path d="M11.6654 15.0002H5.83203" />
      <path d="M8.33203 5.00016H14.1654" />
    </svg>
  )
}

export function StrikeTextIcon({ ...props }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      {...props}
    >
      <path d="M6.66797 15H11.668C13.0487 15 14.168 13.8807 14.168 12.5V12.5" />
      <path d="M15.8346 10.0002H4.16797" />
      <path d="M13.3346 5H9.16797C7.78726 5 6.66797 6.11929 6.66797 7.5V7.5" />
    </svg>
  )
}

export function UnderlineTextIcon({ ...props }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      {...props}
    >
      <path d="M13.3346 5V10C13.3346 11.8409 11.8423 13.3333 10.0013 13.3333V13.3333C8.16035 13.3333 6.66797 11.8409 6.66797 10V5" />
      <path d="M5.83203 15.8332H14.1654" />
    </svg>
  )
}

function TextSquareIcon({ ...props }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      {...props}
    >
      <rect x="2.49609" y="2.49658" width="15.0063" height="15.0063" rx="4" />
      <path d="M7.5 8.12387H12.5021" />
      <path d="M9.99887 8.12402V12.7093" />
    </svg>
  )
}

function DiagonalLineIcon({ width = '24', height = '24', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={width}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      {...props}
    >
      <line x1="1.70711" y1="1.29289" x2="22.7071" y2="22.2929" />
    </svg>
  )
}

function X({ width = '24', height = '24', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fill="currentColor"
        d="M16.75 8.881L15.869 8l-3.494 3.494L8.881 8 8 8.881l3.494 3.494L8 15.869l.881.881 3.494-3.494 3.494 3.494.881-.881-3.494-3.494 3.494-3.494z"
      />
    </svg>
  )
}

function LinkIcon({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      {...props}
    >
      <path d="M12.708 18.364l-1.415 1.415a5 5 0 11-7.07-7.071l1.413-1.415m12.728 1.415l1.415-1.415a5 5 0 00-7.071-7.07l-1.415 1.413M8.5 15.5l7-7" />
    </svg>
  )
}

function TextInput({ width = '20', height = '20', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      stroke="currentColor"
      fill="none"
      viewBox="0 0 20 20"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M10.8333 15.8332H5C3.61929 15.8332 2.5 14.7139 2.5 13.3332V6.6665C2.5 5.28579 3.61929 4.1665 5 4.1665H10.8333" />
      <path d="M13.3346 1.6665V18.3332" />
      <path d="M13.332 15.8332H14.9987C16.3794 15.8332 17.4987 14.7139 17.4987 13.3332V6.6665C17.4987 5.28579 16.3794 4.1665 14.9987 4.1665H13.332" />
      <path d="M5.83203 8.33317H9.16536" />
      <path d="M7.4987 8.3335V11.6668" />
    </svg>
  )
}

function Emoji({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M9.5 14s1.125 1.5 3 1.5 3-1.5 3-1.5m-.75-3.75h.008m-5.258 0H11m9 2.25a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0zm-4.875-2.25a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
      />
    </svg>
  )
}

function Bracket({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M17.428 18c.947 0 1.715-.767 1.715-1.715v-3.428L20 12l-.857-.857V7.714c0-.947-.768-1.714-1.715-1.714M7.572 6c-.947 0-1.715.767-1.715 1.715v3.428L5 12l.857.857v3.428c0 .948.768 1.715 1.715 1.715"
      />
    </svg>
  )
}

function PauseAudio({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      fillRule="evenodd"
      clipRule="evenodd"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      stroke="currentColor"
      {...props}
    >
      <path d="M16 18V18C15.172 18 14.5 17.328 14.5 16.5V7.5C14.5 6.672 15.172 6 16 6V6C16.828 6 17.5 6.672 17.5 7.5V16.5C17.5 17.328 16.828 18 16 18Z" />
      <path d="M8 18V18C7.172 18 6.5 17.328 6.5 16.5V7.5C6.5 6.672 7.172 6 8 6V6C8.828 6 9.5 6.672 9.5 7.5V16.5C9.5 17.328 8.828 18 8 18Z" />
    </svg>
  )
}

function PlayAudio({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 10 13" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M0 1.41358C0 0.766139 0 0.442417 0.134993 0.26397C0.252596 0.10851 0.432348 0.0123103 0.626932 0.000692043C0.850291 -0.0126442 1.11964 0.166924 1.65835 0.52606L8.66872 5.19964C9.11384 5.49639 9.33641 5.64477 9.41396 5.83178C9.48177 5.99528 9.48177 6.17904 9.41396 6.34254C9.33641 6.52956 9.11384 6.67793 8.66872 6.97468L1.65835 11.6483C1.11964 12.0074 0.850291 12.187 0.626932 12.1736C0.432348 12.162 0.252596 12.0658 0.134993 11.9104C0 11.7319 0 11.4082 0 10.7607V1.41358Z" />
    </svg>
  )
}

function CaretUpDown({ width = 12, height = 12, fill = 'none', ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 12 12" fill={fill} {...props}>
      <g clipPath="url(#clip0_2_49)">
        <g filter="url(#filter0_di_2_49)">
          <path
            className="last-caret"
            d="M3.75046 8.25046L6.00059 10.5003L8.25046 8.25021"
            stroke="#B9BBC6"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            shapeRendering="crispEdges"
          />
        </g>
        <path
          className="first-caret"
          d="M3.75021 3.75046L6.00008 1.50034L8.25021 3.75021"
          stroke="#B9BBC6"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <filter
          id="filter0_di_2_49"
          x="-8.99954"
          y="7.50021"
          width="30"
          height="27.7501"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="12" />
          <feGaussianBlur stdDeviation="6" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.109804 0 0 0 0 0.12549 0 0 0 0 0.141176 0 0 0 0.24 0"
          />
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_2_49" />
          <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_2_49" result="shape" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="1" />
          <feGaussianBlur stdDeviation="1" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.12 0" />
          <feBlend mode="normal" in2="shape" result="effect2_innerShadow_2_49" />
        </filter>
        <clipPath id="clip0_2_49">
          <rect width="12" height="12" fill="white" transform="translate(0 0.000675201)" />
        </clipPath>
      </defs>
    </svg>
  )
}

function TagRemove({ width = 16, height = 17, fill = 'none', stroke = '#697077', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 17"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M10.5376 5.29554C10.6343 5.39221 10.6343 5.54887 10.5376 5.64554C10.441 5.74221 10.2843 5.74221 10.1876 5.64554C10.091 5.54887 10.091 5.39221 10.1876 5.29554C10.285 5.19887 10.441 5.19887 10.5376 5.29554"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 14.5C9.34333 14.5 8 13.1567 8 11.5C8 9.87733 9.38 8.49867 11.002 8.5C12.658 8.50133 14 9.844 14 11.5C14 13.1567 12.6573 14.5 11 14.5"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.125 11.4998H9.875"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.0492 8.68933L12.9218 7.81667C13.1852 7.55267 13.3332 7.19667 13.3332 6.82467V3.90133C13.3332 3.12733 12.7058 2.5 11.9305 2.5H9.00717C8.63583 2.5 8.27917 2.648 8.01717 2.91067L2.4105 8.51733C1.86317 9.06467 1.86317 9.952 2.4105 10.4993L5.33383 13.4227C5.88117 13.97 6.7685 13.97 7.31583 13.4227L8.18917 12.5493"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MouseClick({ width = 16, height = 17, fill = 'none', stroke = '#697077', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 17"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M12.1312 10.6919L13.4486 12.0092C13.7393 12.2999 13.7393 12.7719 13.4487 13.0625L12.658 13.8533C12.3674 14.1439 11.8954 14.144 11.6047 13.8533L10.2873 12.5361L9.2947 13.5288C9.09871 13.7248 8.76537 13.6461 8.67802 13.3835L6.76303 7.63892C6.66568 7.34759 6.943 7.07091 7.23434 7.16756L12.9791 9.0819C13.2418 9.16922 13.3205 9.50255 13.1245 9.69856L12.1312 10.6919"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.18652 7.35766L1.66652 7.35775"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.29295 4.69761L3.21289 3.61768"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.26652 10.0444L3.18658 11.1244"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.95305 3.59078L6.95296 2.07078"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.63971 4.67082L10.7196 3.59076"
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CloudUpload({ width = 16, height = 16, fill = 'none', stroke = '#697077', ...props }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M3.88493 10.6678C2.24453 9.52843 1.57885 7.42611 2.26448 5.55022C2.95011 3.67433 4.81457 2.49677 6.80306 2.68374C8.79156 2.87071 10.4038 4.37518 10.7278 6.346C10.8211 6.33936 10.9079 6.33266 11.0012 6.33266C12.4628 6.33215 13.712 7.38489 13.9593 8.82538C14.2065 10.2659 13.3797 11.6749 12.0016 12.1618"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.0017 10.001L8.00083 8.00018L6 10.001"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00046 8.00018V13.3356"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LeadIntegration({
  width = 16,
  height = 16,
  fill = 'none',
  stroke = '#313335',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <mask
        id="mask0"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <circle
          cx="8"
          cy="5.49882"
          r="2.83451"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2.66443 13.3355C2.66443 11.6781 4.00832 10.3342 5.66568 10.3342H7.3884"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.6678 13.0012L11.6675 14.0023"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14.0025 13.0012H10.6678"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M13.0028 10.0007L14.0025 11.0018H10.6678"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0)">
        <rect width="16" height="16" fill="#D4FF00" />
      </g>
    </svg>
  )
}

function NewCaret({
  width = 16,
  height = 16,
  fill = 'none',
  stroke = '#313335',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M7.25024 10.6666L9.91691 7.99992L7.25024 5.33325"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Notes({
  width = 16,
  height = 16,
  fill = 'none',
  stroke = '#313335',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M13.3333 6.66667V3.33333C13.3333 2.59695 12.7364 2 12 2H3.33333C2.59695 2 2 2.59695 2 3.33333V12.6667C2 13.403 2.59695 14 3.33333 14H6.66667"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66667 5.33333H10.6667"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66667 7.99996H8.00001"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66667 10.6667H6.66667"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.2996 9.03843C11.4119 8.81084 11.6436 8.66675 11.8974 8.66675C12.1512 8.66675 12.383 8.81084 12.4953 9.03843L12.8345 9.72604C12.9316 9.92286 13.1193 10.0593 13.3365 10.0908L14.0952 10.2011C14.3463 10.2376 14.5549 10.4135 14.6333 10.6547C14.7117 10.896 14.6464 11.1609 14.4648 11.338L13.9155 11.8738C13.7585 12.0269 13.6869 12.2475 13.724 12.4637L13.8536 13.2192C13.8965 13.4693 13.7937 13.7221 13.5884 13.8712C13.3831 14.0204 13.111 14.0401 12.8864 13.922L12.2076 13.5653C12.0134 13.4632 11.7814 13.4632 11.5873 13.5653L10.9085 13.922C10.6839 14.04 10.4118 14.0203 10.2065 13.8712C10.0013 13.722 9.89846 13.4693 9.94134 13.2192L10.0709 12.4637C10.108 12.2475 10.0364 12.0269 9.87937 11.8738L9.3301 11.338C9.14851 11.1609 9.0832 10.896 9.16163 10.6547C9.24006 10.4135 9.44863 10.2376 9.69969 10.2011L10.4584 10.0908C10.6756 10.0593 10.8634 9.92286 10.9604 9.72604L11.2996 9.03843Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Pix({ width = 20, height = 20, ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M9.48124 11.4543C9.69246 11.2428 10.0562 11.2428 10.2674 11.4543L13.2792 14.4696C13.8346 15.0257 14.5739 15.3311 15.3562 15.3311H15.9468L12.1488 19.1336C10.9637 20.2888 9.03925 20.2888 7.85409 19.1336L4.04047 15.3194H4.40423C5.18651 15.3194 5.92577 15.0139 6.48119 14.4579L9.48124 11.4543ZM10.2674 8.57212C10.0171 8.7875 9.69637 8.79141 9.48124 8.57212L6.48119 5.56854C5.92577 4.97722 5.18651 4.70702 4.40423 4.70702H4.04047L7.85018 0.891263C9.03925 -0.297088 10.9637 -0.297088 12.1488 0.891263L15.9507 4.69527H15.3562C14.5739 4.69527 13.8346 5.00072 13.2792 5.55679L10.2674 8.57212ZM4.40423 5.58812C4.944 5.58812 5.44075 5.80742 5.85536 6.19118L8.85541 9.19476C9.13703 9.44147 9.50471 9.61769 9.87629 9.61769C10.244 9.61769 10.6116 9.44147 10.8933 9.19476L13.905 6.17944C14.2884 5.79958 14.8164 5.58029 15.3562 5.58029H16.8308L19.1111 7.86332C20.2963 9.04987 20.2963 10.9765 19.1111 12.1631L16.8308 14.4461H15.3562C14.8164 14.4461 14.2884 14.2268 13.905 13.8431L10.8933 10.8277C10.3496 10.2834 9.3991 10.2834 8.85541 10.8317L5.85536 13.8313C5.44075 14.2151 4.944 14.4344 4.40423 14.4344H3.15962L0.890217 12.1631C-0.296739 10.9765 -0.296739 9.04987 0.890217 7.86332L3.15962 5.58812H4.40423Z"
        fill="#717984"
      />
    </svg>
  )
}
function ArrowDownMini({
  width = 6,
  height = 6,
  fill = 'none',
  stroke = '#313335',
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 6 6"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M3.86603 5C3.48113 5.66667 2.51888 5.66667 2.13397 5L0.401923 2C0.0170231 1.33333 0.498149 0.5 1.26795 0.5L4.73205 0.499999C5.50185 0.499999 5.98298 1.33333 5.59808 2L3.86603 5Z"
        fill="currentColor"
      />
    </svg>
  )
}

function Ticket({ width = 20, height = 20, ...props }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M2.50016 2.5V17.5"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5002 2.5V17.5"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.00016 2.5V14.5"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.33317 2.5V14.5"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.6667 2.5V11.6667"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.1667 2.5V14.5"
        stroke="#717984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
function Backward({ width = 16, height = 16, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <mask
        id="mask0_7477_83816"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <path
          d="M3.33325 8.66667C3.33325 11.244 5.42259 13.3333 7.99992 13.3333C10.5773 13.3333 12.6666 11.244 12.6666 8.66667C12.6666 6.08933 10.5773 4 7.99992 4H3.33325M3.33325 4L5.33325 2M3.33325 4L5.33325 6M9.17992 7.48667L6.81992 9.84667M9.17992 9.84667L6.81992 7.48667"
          stroke="#313335"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_7477_83816)">
        <rect width="16" height="16" fill="currentColor" />
      </g>
    </svg>
  )
}

function Bookmark({
  height = 24,
  width = 24,
  fill = 'none',
  stroke = '#7A8696',
  ...props
}: IconProps) {
  return (
    <svg height={height} width={width} viewBox="0 0 24 24" {...props}>
      <path
        d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"
        fill={fill}
        stroke={stroke}
      />
    </svg>
  )
}

function CheckWhiteGreen({ height = 120, width = 120, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle
        cx="60"
        cy="60"
        r="49.7041"
        fill="url(#paint0_linear_7673_154733)"
        stroke="url(#paint1_linear_7673_154733)"
      />
      <circle opacity="0.13" cx="60" cy="60" r="54.602" stroke="url(#paint2_linear_7673_154733)" />
      <path
        opacity="0.13"
        d="M60 119.5C27.139 119.5 0.500002 92.8609 0.500005 60C0.500012 27.1391 27.1391 0.499992 60 0.499995C92.861 0.500002 119.5 27.1391 119.5 60C119.5 92.8609 92.8609 119.5 60 119.5Z"
        stroke="url(#paint3_linear_7673_154733)"
      />
      <path
        d="M75.5103 15.5102L76.8091 18.0148L79.592 19.1837L76.8091 20.3526L75.5103 22.8571L74.2116 20.3526L71.4287 19.1837L74.2116 18.0148L75.5103 15.5102Z"
        fill="white"
      />
      <path
        d="M50.6124 20.4082L51.7813 22.9128L54.2859 24.0816L51.7813 25.2505L50.6124 27.7551L49.4435 25.2505L46.939 24.0816L49.4435 22.9128L50.6124 20.4082Z"
        fill="white"
      />
      <path
        d="M42.449 16.3265L43.0984 17.718L44.4898 18.3674L43.0984 19.0167L42.449 20.4082L41.7996 19.0167L40.4082 18.3674L41.7996 17.718L42.449 16.3265Z"
        fill="white"
      />
      <path
        d="M84.0818 31.0204L84.7312 32.4118L86.1226 33.0612L84.7312 33.7106L84.0818 35.102L83.4324 33.7106L82.041 33.0612L83.4324 32.4118L84.0818 31.0204Z"
        fill="white"
      />
      <path
        d="M64.4897 22.8571L66.1781 26.7532L69.7958 28.5714L66.1781 30.3897L64.4897 34.2857L62.8013 30.3897L59.1836 28.5714L62.8013 26.7532L64.4897 22.8571Z"
        fill="white"
      />
      <ellipse cx="29.4687" cy="24.2464" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="77.8935" cy="65.9402" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="49.9302" cy="33.5117" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="61.8657" cy="17.9592" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="36.289" cy="63.6239" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="70.3916" cy="42.777" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="57.0918" cy="65.2785" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="90.8525" cy="52.0422" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="95.6269" cy="74.5437" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="99.3779" cy="31.8572" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="78.917" cy="22.5919" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="36.6303" cy="48.7332" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="8.32566" cy="48.0714" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <ellipse cx="111.314" cy="61.3076" rx="0.841285" ry="0.816327" fill="#FCFCFD" />
      <g filter="url(#filter0_d_7673_154733)">
        <path
          d="M89.3998 48.7666L54.1129 83.9045C52.6459 85.3652 50.2682 85.3652 48.8012 83.9045L29.5992 64.7968C28.1336 63.3362 28.1336 60.9679 29.5992 59.5073L35.0042 54.1257C36.4712 52.6651 38.8489 52.6651 40.3159 54.1257L51.4564 65.2069L78.6831 38.0955C80.1501 36.6348 82.5278 36.6348 83.9948 38.0955L89.3998 43.4772C90.8667 44.9379 90.8667 47.306 89.3998 48.7666Z"
          fill="white"
          fill-opacity="0.72"
          shapeRendering="crispEdges"
        />
        <path
          d="M48.6074 84.4092C50.278 85.912 52.8558 85.8619 54.4658 84.2588L89.7529 49.1211L89.9033 48.9629C91.3654 47.3518 91.3653 44.8924 89.9033 43.2812L89.7529 43.123L84.3477 37.7412C82.7376 36.1381 80.1598 36.088 78.4893 37.5908L78.3301 37.7412L51.4551 64.502L40.6689 53.7715C39.0589 52.1684 36.4811 52.1183 34.8105 53.6211L34.6514 53.7715L29.2461 59.1533C27.5846 60.8094 27.5845 63.4954 29.2461 65.1514L48.4482 84.2588L48.6074 84.4092Z"
          stroke="#C8EB00"
          shapeRendering="crispEdges"
        />
      </g>
      <defs>
        <filter
          id="filter0_d_7673_154733"
          x="19.5"
          y="28"
          width="80"
          height="66"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="4" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.743439 0 0 0 0 0.894231 0 0 0 0 0 0 0 0 1 0"
          />
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_7673_154733" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_7673_154733"
            result="shape"
          />
        </filter>
        <linearGradient
          id="paint0_linear_7673_154733"
          x1="75.102"
          y1="-35.102"
          x2="20"
          y2="95.9184"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#D4FF00" />
          <stop offset="1" stopColor="#FAFAFA" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_7673_154733"
          x1="60"
          y1="9.79593"
          x2="36.3265"
          y2="30.6123"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#D4FF00" />
          <stop offset="1" stopColor="#D4FF00" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_7673_154733"
          x1="60"
          y1="4.89795"
          x2="34.0169"
          y2="27.7451"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#D4FF00" />
          <stop offset="1" stopColor="#D4FF00" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="paint3_linear_7673_154733"
          x1="60"
          y1="120"
          x2="88.2927"
          y2="95.1219"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#D4FF00" />
          <stop offset="1" stopColor="#D4FF00" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function Medal({ height = 17, width = 17, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 17 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle
        cx="7.99996"
        cy="10.1666"
        r="4.33333"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse
        cx="8.00004"
        cy="10.1667"
        rx="1.66667"
        ry="1.66667"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.27405 5.84087L10.4136 2.78436C10.5383 2.60615 10.7422 2.50001 10.9597 2.5H13.3322C13.5808 2.5 13.8087 2.6383 13.9235 2.85879C14.0383 3.07928 14.0209 3.34533 13.8784 3.54898L11.2513 7.30193"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.72594 5.84087L5.58642 2.78436C5.46166 2.60614 5.25781 2.5 5.04026 2.5H2.66777C2.41918 2.5 2.19125 2.6383 2.07645 2.85879C1.96165 3.07928 1.97906 3.34533 2.12162 3.54898L4.74871 7.30193"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Publish({ height = 20, width = 20, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M1 7V5C1 2.79086 2.79086 1 5 1H15C17.2091 1 19 2.79086 19 5V15C19 17.2091 17.2091 19 15 19H13M12 8L15 5M15 5H12M15 5V8M6.90625 15.9062H4.09375M6.90625 13.0938H4.09375M3.25 19H7.75C8.99264 19 10 17.9927 10 16.75V12.25C10 11.0074 8.99264 10 7.75 10H3.25C2.00736 10 1 11.0074 1 12.25V16.75C1 17.9927 2.00736 19 3.25 19Z"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function PackageBox({ height = 37, width = 37, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 37" fill="none" {...props}>
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M32.0057 12.6311V29.0044C32.0057 30.662 30.662 32.0057 29.0044 32.0057H7.9957C6.33816 32.0057 4.99445 30.662 4.99445 29.0044V12.6311C4.99388 12.2242 5.07608 11.8213 5.23605 11.4471L7.21688 6.8117C7.6905 5.70852 8.77597 4.99372 9.97653 4.99445H27.0236C28.2253 4.99445 29.311 5.71126 29.7833 6.81621L31.7641 11.4471C31.9238 11.8214 32.006 12.2242 32.0057 12.6311Z"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M4.99445 12.4975H31.9907"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M21.5013 4.99445L23.0019 12.4976V17.3371C22.9648 18.0137 22.3882 18.5333 21.7114 18.5001H15.2887C14.6119 18.5333 14.0353 18.0137 13.9982 17.3371V12.4976L15.4988 4.99445"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M9.49628 27.5038H12.4975"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Delivery({ height = 37, width = 37, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 37" fill="none" {...props}>
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M32.0056 12.6311V29.0044C32.0056 30.6619 30.6619 32.0056 29.0044 32.0056H7.99564C6.3381 32.0056 4.99439 30.6619 4.99439 29.0044V12.6311C4.99382 12.2241 5.07602 11.8213 5.23599 11.4471L7.21682 6.81164C7.69043 5.70846 8.77591 4.99366 9.97647 4.99439H27.0236C28.2252 4.99439 29.311 5.7112 29.7832 6.81614L31.764 11.4471C31.9238 11.8214 32.006 12.2241 32.0056 12.6311Z"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M4.99438 12.4974H31.9906"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M21.5012 4.99438L23.0019 12.4975V17.337C22.9647 18.0136 22.3881 18.5332 21.7113 18.5H15.2886C14.6118 18.5332 14.0353 18.0136 13.9981 17.337V12.4975L15.4987 4.99438"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M9.49628 27.5038H12.4975"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Groups({ height = 37, width = 37, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 37" fill="none" {...props}>
      <path
        d="M24.5001 30.5V29C24.5001 25.6863 21.8138 23 18.5001 23H9.50006C6.18635 23 3.50006 25.6863 3.50006 29V30.5"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <ellipse
        cx="14.0001"
        cy="11"
        rx="6"
        ry="6"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M33.5 30.5V29C33.5 25.6863 30.8137 23 27.5 23V23"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M23 5C26.3137 5 29 7.68629 29 11C29 14.3137 26.3137 17 23 17"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Graduate({ height = 37, width = 37, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 36" fill="none" {...props}>
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M15.054 6.14249L5.79301 11.2875C3.84601 12.369 3.84601 15.168 5.79301 16.2495L15.054 21.3945C17.196 22.584 19.8015 22.584 21.945 21.3945L31.206 16.2495C33.153 15.168 33.153 12.369 31.206 11.2875L21.945 6.14249C19.8015 4.95299 17.1975 4.95299 15.054 6.14249Z"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M9.48633 18.3V24.186C9.48633 25.6095 10.1988 26.937 11.3823 27.7245L13.7928 29.328C16.6443 31.224 20.3553 31.224 23.2053 29.328L25.6158 27.7245C26.8008 26.937 27.5118 25.608 27.5118 24.186V18.3"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function ChartAquare({ height = 37, width = 37, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 36" fill="none" {...props}>
      <rect
        x="4.99463"
        y="4.49438"
        width="27.0112"
        height="27.0112"
        rx="9"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M10.9971 18L15.4989 22.5019L21.5014 13.4981L26.0033 18"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Construction({ height = 37, width = 37, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 36" fill="none" {...props}>
      <path
        d="M12.4973 31.5056V5.99501C12.4973 5.16624 13.1692 4.49438 13.9979 4.49438H23.0017C23.8305 4.49438 24.5023 5.16624 24.5023 5.99501V31.5056"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M32.0056 31.5056V11.867C32.0056 11.1103 31.3922 10.4969 30.6355 10.4969H24.5024"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M12.4973 10.4969H6.36421C5.60754 10.4969 4.99414 11.1103 4.99414 11.867V31.5056"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M24.5024 14.9987H28.254"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M24.5024 19.5006H28.254"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M24.5024 24.0025H28.254"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M8.74585 14.9987H12.4974"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M8.74585 19.5006H12.4974"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M8.74585 24.0025H12.4974"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16.249 19.5006H20.7509"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16.249 24.0025H20.7509"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16.249 14.9987H20.7509"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16.249 10.4969H20.7509"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M18.4998 28.5044V31.5056"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M33.5062 31.5056H3.49365"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function StreamVideo({ height = 37, width = 36, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 36" fill="none" {...props}>
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M29.1785 9V27C29.1785 28.6575 27.836 30 26.1785 30H10.8215C9.16403 30 7.82153 28.6575 7.82153 27V9C7.82153 7.3425 9.16403 6 10.8215 6H26.18C27.836 6 29.1785 7.3425 29.1785 9Z"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M29.1785 9H31.5815C32.8235 9 33.8315 10.008 33.8315 11.25V24.75C33.8315 25.992 32.8235 27 31.5815 27H29.1785"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M7.82125 27H5.41675C4.17475 27 3.16675 25.992 3.16675 24.75V11.25C3.16675 10.008 4.17475 9 5.41675 9H7.81975"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M17.6058 14.754L21.7623 17.2125C22.3608 17.5665 22.3608 18.4335 21.7623 18.7875L17.6058 21.246C16.9953 21.6075 16.2258 21.1665 16.2258 20.4585V15.5415C16.2258 14.832 16.9968 14.3925 17.6058 14.754V14.754Z"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Stars({ height = 22, width = 21, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 22 21" fill="none" {...props}>
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M10.9998 2.42841L13.461 7.45379L18.966 8.26466L14.9829 12.1739L15.9229 17.6966L10.9998 15.0879L6.07676 17.6966L7.01676 12.1739L3.03369 8.26466L8.53788 7.45379L10.9998 2.42841Z"
        fill="#565C61"
        stroke="#565C61"
        stroke-width="0.838542"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Drugs({ height = 37, width = 37, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 37 37" fill="none" {...props}>
      <path
        d="M24.9016 4.59835C26.3661 6.06282 26.3661 8.43718 24.9016 9.90165C23.4372 11.3661 21.0628 11.3661 19.5983 9.90165C18.1339 8.43718 18.1339 6.06282 19.5983 4.59835C21.0628 3.13388 23.4372 3.13388 24.9016 4.59835"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M13.7426 11.2574C16.0858 13.6005 16.0858 17.3995 13.7426 19.7426C11.3995 22.0858 7.6005 22.0858 5.25736 19.7426C2.91421 17.3995 2.91421 13.6005 5.25736 11.2574C7.60051 8.91421 11.3995 8.91421 13.7426 11.2574"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M15.5 15.5H3.5"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M32.1726 23.2325L24.7326 30.6725C22.9626 32.4425 20.0946 32.4425 18.3246 30.6725V30.6725C16.5546 28.9025 16.5546 26.0345 18.3246 24.2645L25.7646 16.8245C27.5346 15.0545 30.4026 15.0545 32.1726 16.8245V16.8245C33.9426 18.5945 33.9426 21.464 32.1726 23.2325Z"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M22.0698 20.57L28.4298 26.93"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Setting({ height = 31, width = 30, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 31 30" fill="none" {...props}>
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M17.7498 17.05L7.5498 27.25C6.1998 28.6 4.0998 28.6 2.7498 27.25C1.3998 25.9 1.3998 23.8 2.7498 22.45L12.9498 12.25C11.7498 9.25001 12.4998 5.80001 14.8998 3.40001C17.4498 0.850011 21.1998 0.400011 24.1998 1.60001C24.3498 1.60001 24.3498 1.75001 24.1998 1.90001L18.7998 7.30001L22.6998 11.2L28.2498 5.80001C28.2498 5.80001 28.3998 5.80001 28.5498 5.80001C30.0498 8.80001 29.2998 12.55 26.7498 15.1C24.1998 17.5 20.7498 18.1 17.7498 17.05Z"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Book({ height = 27, width = 29, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 27 29" fill="none" {...props}>
      <path
        d="M1.49512 3.99557V25.0043C1.49512 26.6619 2.83882 28.0056 4.49637 28.0056H22.5039C24.1614 28.0056 25.5051 26.6619 25.5051 25.0043V9.99807C25.5051 8.34053 24.1614 6.99682 22.5039 6.99682H4.49637C2.83882 6.99682 1.49512 5.65312 1.49512 3.99557V3.99557C1.49512 2.33803 2.83882 0.994324 4.49637 0.994324H24.0045"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M13.5001 6.99689V14.5L10.4988 12.9994L7.49756 14.5V6.99689"
        stroke="#565C61"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Uploads({ height = 16, width = 16, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <mask
        id="mask0_8710_1675"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <path
          d="M3.88493 10.6678C2.24453 9.52843 1.57885 7.42611 2.26448 5.55022C2.95011 3.67433 4.81457 2.49677 6.80306 2.68374C8.79156 2.87071 10.4038 4.37518 10.7278 6.346C10.8211 6.33936 10.9079 6.33266 11.0012 6.33266C12.4628 6.33215 13.712 7.38489 13.9593 8.82538C14.2065 10.2659 13.3797 11.6749 12.0016 12.1618"
          stroke="#313335"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M10.0007 10.001L7.99986 8.00018L5.99902 10.001"
          stroke="#313335"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M8.00046 8.00018V13.3356"
          stroke="#313335"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </mask>
      <g mask="url(#mask0_8710_1675)">
        <rect width="16" height="16" fill="#1F2123" />
      </g>
    </svg>
  )
}

function AlertCircle({ height = 24, width = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <mask
        id="mask0_10344_10599"
        style={{ maskType: 'luminance' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M12 21V21C7.029 21 3 16.971 3 12V12C3 7.029 7.029 3 12 3V3C16.971 3 21 7.029 21 12V12C21 16.971 16.971 21 12 21Z"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M12 17V12H11"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M11.749 8C11.611 8 11.499 8.112 11.5 8.25C11.5 8.388 11.612 8.5 11.75 8.5C11.888 8.5 12 8.388 12 8.25C12 8.112 11.888 8 11.749 8"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </mask>
      <g mask="url(#mask0_10344_10599)">
        <rect width="24" height="24" fill="#03A0F0" />
      </g>
    </svg>
  )
}

function AlertCircleV2({ height = 24, width = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <mask
        id="mask0_10344_10599"
        style={{ maskType: 'luminance' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="24"
        height="24"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M12 21V21C7.029 21 3 16.971 3 12V12C3 7.029 7.029 3 12 3V3C16.971 3 21 7.029 21 12V12C21 16.971 16.971 21 12 21Z"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M12 17V12H11"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M11.749 8C11.611 8 11.499 8.112 11.5 8.25C11.5 8.388 11.612 8.5 11.75 8.5C11.888 8.5 12 8.388 12 8.25C12 8.112 11.888 8 11.749 8"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </mask>
      <g mask="url(#mask0_10344_10599)">
        <rect width="24" height="24" fill={fill} />
      </g>
    </svg>
  )
}

function MobileAccess({ height = 24, width = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 21" fill={fill} {...props}>
      <path
        d="M11.5626 16.3574H2.50008C2.04008 16.3574 1.66675 15.9841 1.66675 15.5241V14.6908C1.66675 14.2308 2.04008 13.8574 2.50008 13.8574H11.5626"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16.6667 4.69071C16.6667 3.76988 15.9208 3.02405 15 3.02405H4.16667C3.24583 3.02405 2.5 3.76988 2.5 4.69071V13.8574"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M13.2292 7.19067H16.6667C17.5875 7.19067 18.3333 7.93651 18.3333 8.85734V16.3573C18.3333 17.2782 17.5875 18.024 16.6667 18.024H13.2292C12.3083 18.024 11.5625 17.2782 11.5625 16.3573V8.85734C11.5625 7.93651 12.3083 7.19067 13.2292 7.19067Z"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16.6667 7.19067V4.69067"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M14.2166 16.1491H15.6749"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Circle({ height = 24, width = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 99 96" fill="none" {...props}>
      <mask
        id="mask0_6956_80464"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="99"
        height="96"
      >
        <rect
          y="96"
          width="96"
          height="99"
          transform="rotate(-90 0 96)"
          fill="url(#paint0_linear_6956_80464)"
        />
      </mask>
      <g mask="url(#mask0_6956_80464)">
        <g opacity="0.4">
          <path
            d="M12.9332 -25.624C53.7584 -25.6238 86.8502 7.34058 86.8502 48C86.8502 88.6594 53.7584 121.624 12.9332 121.624C-27.8921 121.624 -60.9847 88.6596 -60.9847 48C-60.9847 7.34043 -27.8921 -25.624 12.9332 -25.624Z"
            stroke="url(#paint1_linear_6956_80464)"
          />
          <path
            d="M30.7684 -7.85889C61.7432 -7.85882 86.8502 17.1516 86.8504 47.9995C86.8504 78.8476 61.7434 103.859 30.7684 103.859C-0.206671 103.859 -25.3137 78.8476 -25.3137 47.9995C-25.3134 17.1516 -0.206532 -7.85889 30.7684 -7.85889Z"
            stroke="url(#paint2_linear_6956_80464)"
          />
          <path
            d="M49.5269 11.1304C70.1419 11.1306 86.8501 27.7762 86.8501 48.3052C86.85 68.8341 70.1418 85.4797 49.5269 85.48C28.9117 85.48 12.2027 68.8342 12.2026 48.3052C12.2026 27.776 28.9116 11.1304 49.5269 11.1304Z"
            stroke="url(#paint3_linear_6956_80464)"
          />
          <path
            d="M0.0172729 -38.4897C47.9755 -38.4897 86.8501 0.234234 86.8503 47.9985C86.8503 95.763 47.9756 134.488 0.0172729 134.488C-47.9411 134.488 -86.8157 95.763 -86.8157 47.9985C-86.8156 0.234209 -47.941 -38.4897 0.0172729 -38.4897Z"
            stroke="url(#paint4_linear_6956_80464)"
          />
          <path
            d="M-12.2827 -50.7407C42.4687 -50.7405 86.8499 -6.53123 86.8501 47.9995C86.8501 102.53 42.4688 146.74 -12.2827 146.741C-67.0344 146.741 -111.417 102.531 -111.417 47.9995C-111.416 -6.53138 -67.0343 -50.7407 -12.2827 -50.7407Z"
            stroke="url(#paint5_linear_6956_80464)"
          />
        </g>
      </g>
      <defs>
        <linearGradient
          id="paint0_linear_6956_80464"
          x1="48"
          y1="96"
          x2="48"
          y2="152.754"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="#D9D9D9" />
          <stop offset="1" stop-color="#737373" stop-opacity="0" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_6956_80464"
          x1="-61.4847"
          y1="48.0001"
          x2="87.3503"
          y2="48.0001"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="white" />
          <stop offset="1" stop-color="#212126" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_6956_80464"
          x1="-25.8137"
          y1="47.9999"
          x2="87.3501"
          y2="47.9999"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="white" />
          <stop offset="1" stop-color="#212126" />
        </linearGradient>
        <linearGradient
          id="paint3_linear_6956_80464"
          x1="11.7026"
          y1="48.305"
          x2="87.3502"
          y2="48.305"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="white" />
          <stop offset="1" stop-color="#212126" />
        </linearGradient>
        <linearGradient
          id="paint4_linear_6956_80464"
          x1="-87.3157"
          y1="47.9989"
          x2="87.3501"
          y2="47.9989"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="white" />
          <stop offset="1" stop-color="#212126" />
        </linearGradient>
        <linearGradient
          id="paint5_linear_6956_80464"
          x1="-111.917"
          y1="47.9998"
          x2="87.3502"
          y2="47.9998"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="white" />
          <stop offset="1" stop-color="#212126" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function SlashBar({ height = 24, width = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 6 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M3.528 2.92H5.005L2.317 13H0.84L3.528 2.92Z" fill="currentColor" />
    </svg>
  )
}

function Reply({ height = 24, width = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 14 12" fill="none" {...props}>
      <path
        d="M12.7075 8L9.78069 5M12.7075 8L9.78069 11M12.7075 8H5C2.79086 8 1 6.20914 1 4L1 1"
        stroke="#989EA4"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

function Sparkle({ height = 22, width = 21, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2L14.7 9.3L22 12L14.7 14.7L12 22L9.3 14.7L2 12L9.3 9.3L12 2Z"
        fill="#78BB00"
        stroke="#78BB00"
        strokeWidth="0.838542"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ShieldProtected({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M3.99658 11.1375V6.87275C3.99658 5.9976 4.5653 5.22399 5.40062 4.96295L11.4031 3.08717C11.7917 2.96573 12.2081 2.96573 12.5967 3.08717L18.5992 4.96295C19.4345 5.22399 20.0032 5.9976 20.0032 6.87275V11.1375C20.0032 15.3077 17.4164 19.0405 13.5118 20.5047L12.3512 20.9399C12.1247 21.0248 11.8751 21.0248 11.6486 20.9399L10.4881 20.5047C6.58339 19.0405 3.99658 15.3077 3.99658 11.1375Z"
        stroke="#697077"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M12.0002 7.97217V12.0001"
        stroke="#697077"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M12.1253 15.1262C12.1253 15.1952 12.0693 15.2512 12.0002 15.2512C11.9311 15.2512 11.8752 15.1952 11.8752 15.1262C11.8752 15.0571 11.9311 15.0011 12.0002 15.0011"
        stroke="#697077"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M12.0002 15.0012C12.0692 15.0012 12.1252 15.0571 12.1252 15.1262"
        stroke="#697077"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  )
}

const Icons = {
  Backward,
  NewCaret,
  CaretUpDown,
  SendShare,
  Medal,
  Switch,
  Partner,
  AccountingCalculatorCircle,
  ArrowDown2,
  ArrowLeft,
  Home,
  LineGraphic,
  Users,
  Funnel,
  FunnelButton,
  FunnelFilter,
  Cloaker,
  BookPages,
  DivingMask,
  New2Paper,
  Heart,
  UsersTeam,
  SingleUser,
  Logout,
  DomainGlobe,
  SupportChat,
  InternetGlobe,
  Plus,
  Settings,
  Lifebuoy,
  Close,
  Duplicate,
  ChevronRight,
  ChevronDown,
  Check,
  ExclamationTriangle,
  Search,
  ArrowRight,
  InfoCircle,
  HelpBalloon,
  ServerError,
  SecurityGlobe,
  Like,
  LinkCheckmarkCircle,
  Google,
  Apple,
  Facebook,
  Filter,
  Pages,
  SquarePages,
  ExclamationCircle,
  Shield,
  Devices,
  PencilRuler,
  Ordination,
  Options,
  Inactive,
  List,
  Copy,
  Triangle,
  Url,
  More,
  Clock,
  Clock2,
  MapIcon,
  Image,
  UsersAccesses,
  Edit,
  Edit2,
  Eyes,
  Eye,
  Delete,
  Create,
  CheckCircle,
  LoadingCircle,
  CloseCircle,
  Whatsapp,
  Mail,
  Loupe,
  ArrowRedirect,
  AddImage,
  Pallette,
  Flag,
  Cart,
  PlusThin,
  PageTemplatePlaceholder,
  FunnelTemplatePlaceholder,
  CheckCircleFilled,
  CheckCircleFilled2,
  ZoomIn,
  ZoomOut,
  Group,
  CirclesAttachment,
  Download,
  CircleInactive,
  ShowPasswordIcon,
  WhatsappLines,
  DoubleArrowLeft,
  DoubleArrowRight,
  DoubleExternalLink,
  Webhooks,
  BookLaw,
  Star,
  Browser,
  Scripts,
  Dots,
  Active,
  LoupeBox,
  CheckFilters,
  Icognito,
  Device,
  GroupUsers,
  Network,
  Share,
  Share3,
  PlusSidebar,
  PlusCircle,
  Warning,
  Arrow,
  Desktop,
  Tablet,
  Mobile,
  Share2,
  HidePasswordIcon,
  Upload,
  Send,
  Exit,
  Linked,
  Import,
  CheckCircleStroke,
  Logo,
  HelpCircle,
  ExclamationCircle2,
  Article,
  GlobeDomains,
  CartDomains,
  Dashboard,
  Project,
  ArrowDirect,
  Calender,
  CalenderV2,
  LogoGray,
  LogoIcon,
  ChipLight,
  Visa,
  MasterCard,
  Elo,
  Dinersclub,
  Hipercard,
  MiniLogo,
  Security,
  Clickmax,
  UploadIcon,
  BottomLeft,
  BottomRight,
  CheckOnboarding,
  CheckGreen,
  Unlink,
  ArrowDown,
  PandaPlay,
  Shopping,
  Sales,
  Wallet,
  Refund,
  Text,
  Video,
  Images,
  Audio,
  EmptySearch,
  Tags,
  Bin,
  Timer,
  FaceEmoticon,
  Brackets,
  Link,
  Bold,
  Italic,
  StrikeThrough,
  BulletList,
  OrderedList,
  Code,
  Automations,
  Email,
  WhatsApp,
  Telegram,
  DoubleCheck,
  PaperClip,
  MovementArrows,
  IGaming,
  PlayVideo,
  ClosePill,
  ArrowRightv2,
  Number404,
  Reload,
  TagModel,
  Cloud,
  sentenceColor,
  emojiFace,
  CircleStatus,
  AlignLeft,
  AlignRight,
  AlignCenter,
  AlignJustified,
  ReverseLeft,
  ReverseRight,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  RemoveFormatting,
  Remove,
  LineDashed,
  Subscript,
  Superscript,
  Paragraph,
  Eraser,
  CreditCard,
  Affiliates,
  CircleInfo,
  MagiWand,
  Commission,
  Marketplace,
  ArrowRightIntegration,
  QuestionCircle,
  Bar,
  PlusList,
  GridColumn,
  PlusPerson,
  Tags2,
  TagsV2,
  Plus2,
  Close2,
  Setup,
  Phone,
  BarTab,
  OrderArrows,
  PointerUp,
  PointerDown,
  Kanban,
  List2,
  DotsGroup,
  CopyDuplicate,
  Copy2,
  Info,
  Graphic,
  Union,
  Polygon,
  File,
  AddPlus,
  SaveEdit,
  Film,
  FolderEdit,
  FolderArrow,
  Folder,
  FolderMini,
  Zip,
  Code2,
  ListIcon,
  DoubleArrows,
  Tag,
  FolderLines,
  CheckBadge,
  ErrorBadge,
  TelegramRounded,
  WhatsappRounded,
  ClickmaxV2,
  ClickMaxV2Sm,
  SpanishFlag,
  EnglishFlag,
  BrazilFlag,
  General,
  Folders,
  Folder2,
  Funnelv2,
  Browsers,
  MessageTree,
  Wrench,
  SettingsGear,
  ImagesSquare,
  Stack,
  CXLetters,
  ChartBar,
  Refine,
  FamilyTree,
  Package,
  Faders,
  News,
  FolderV2,
  Premium,
  EmailRounded,
  Archive,
  Pause,
  Thunder,
  UnorderedList,
  Undo,
  Redo,
  TextIcon,
  ImageIcon,
  ButtonCursor,
  PageDivider,
  TextLeft,
  TextCenter,
  TextRight,
  TextJustify,
  BoldTextIcon,
  ItalicTextIcon,
  StrikeTextIcon,
  UnderlineTextIcon,
  TextSquareIcon,
  DiagonalLineIcon,
  X,
  LinkIcon,
  TextInput,
  Emoji,
  Bracket,
  FiltersV2,
  FiltersV3,
  Credit,
  Pix,
  Ticket,
  PauseAudio,
  PlayAudio,
  TagRemove,
  MouseClick,
  CloudUpload,
  LeadIntegration,
  Notes,
  ArrowDownMini,
  Bookmark,
  CheckWhiteGreen,
  Publish,
  PackageBox,
  Delivery,
  Groups,
  Graduate,
  ChartAquare,
  Construction,
  StreamVideo,
  Stars,
  Drugs,
  Setting,
  Book,
  Uploads,
  AlertCircle,
  AlertCircleV2,
  AudioMicrophone,
  SendPaperPlane,
  BrowserV2,
  MobileAccess,
  Circle,
  SlashBar,
  Reply,
  Sparkle,
  ShieldProtected,
}

export default Icons
