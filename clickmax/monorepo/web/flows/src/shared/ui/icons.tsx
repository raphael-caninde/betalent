type IconProps = React.ComponentProps<'svg'>

export function ArrowLeft({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#363940" {...props}>
      <path d="M5 12H19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 7L5 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 17L5 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Settings({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.65304 18.6366L10.1793 19.8201C10.4989 20.5398 11.2125 21.0036 12 21.0036V21.0036C12.7875 21.0036 13.5012 20.5398 13.8208 19.8201L14.347 18.6366C14.5343 18.2167 14.8494 17.8666 15.2474 17.6362V17.6362C15.6478 17.4052 16.1111 17.3068 16.5709 17.3551L17.8585 17.4921C18.6415 17.575 19.3998 17.1887 19.7933 16.5067V16.5067C20.1872 15.8251 20.1425 14.9753 19.6792 14.3388L18.9169 13.2914C18.6455 12.9156 18.5004 12.4634 18.5027 11.9998V11.9998C18.5026 11.5376 18.649 11.0872 18.9209 10.7133L19.6832 9.66587C20.1465 9.02936 20.1913 8.17958 19.7973 7.49797V7.49797C19.4038 6.81595 18.6455 6.42974 17.8625 6.51256L16.5749 6.64962C16.1151 6.6979 15.6518 6.5995 15.2514 6.3685V6.3685C14.8526 6.13683 14.5374 5.78488 14.351 5.36308L13.8208 4.17959C13.5012 3.45984 12.7875 2.99609 12 2.99609V2.99609C11.2125 2.99609 10.4989 3.45984 10.1793 4.17959L9.65304 5.36308C9.4666 5.78488 9.15142 6.13683 8.75267 6.3685V6.3685C8.35219 6.5995 7.88891 6.6979 7.42911 6.64962L6.13758 6.51256C5.35456 6.42974 4.59625 6.81595 4.20277 7.49797V7.49797C3.80878 8.17958 3.85349 9.02936 4.31682 9.66587L5.07914 10.7133C5.351 11.0872 5.49739 11.5376 5.49731 11.9998V11.9998C5.49739 12.4621 5.351 12.9125 5.07914 13.2864L4.31682 14.3338C3.85349 14.9703 3.80878 15.8201 4.20277 16.5017V16.5017C4.59661 17.1833 5.35466 17.5694 6.13758 17.4871L7.42511 17.3501C7.88491 17.3018 8.34819 17.4002 8.74866 17.6312V17.6312C9.14891 17.8622 9.46555 18.2142 9.65304 18.6366V18.6366Z"
        stroke="#7A8696"
        strokeWidth="1.5"
      />
      <circle
        cx="11.9997"
        cy="11.9997"
        r="2.6481"
        stroke="#7A8696"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Thunder({ ...props }: IconProps) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.48207 2.41797L3.47339 10.4617H8.77495L8.06783 15.5805L14.0765 7.53672H8.77495L9.48207 2.41797Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Telegram({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <g clipPath="url(#clip0_17468_216629)">
        <path
          fill="#18A5EE"
          fillRule="evenodd"
          d="M24 12c0 6.627-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0s12 5.373 12 12zM12.43 8.859c-1.167.485-3.5 1.49-6.998 3.014-.568.226-.866.447-.893.663-.046.366.412.51 1.034.705.085.027.173.054.263.084.613.199 1.437.432 1.865.441.389.008.823-.152 1.302-.48 3.268-2.207 4.955-3.322 5.061-3.346.075-.017.179-.039.249.024.07.062.063.18.056.212-.046.193-1.84 1.862-2.77 2.726-.29.269-.495.46-.537.504-.094.097-.19.19-.282.279-.57.548-.996.96.024 1.632.49.323.882.59 1.273.856.427.291.853.581 1.405.943.14.092.274.187.405.28.497.355.944.673 1.496.623.32-.03.652-.331.82-1.23.397-2.126 1.179-6.73 1.36-8.628a2.123 2.123 0 00-.02-.472.506.506 0 00-.172-.325c-.143-.117-.365-.142-.465-.14-.451.008-1.143.249-4.476 1.635z"
          clipRule="evenodd"
        />
      </g>
      <defs>
        <clipPath id="clip0_17468_216629">
          <path fill="#fff" d="M0 0H24V24H0z" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Trash({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fillRule="evenodd"
        stroke="#7A8696"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M14.657 18.759H9.343c-.882 0-1.616-.68-1.683-1.56l-.724-9.414h10.129L16.34 17.2a1.688 1.688 0 01-1.684 1.559z"
        clipRule="evenodd"
      />
      <path
        stroke="#7A8696"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M18.003 7.785H5.998"
      />
      <path
        fillRule="evenodd"
        stroke="#7A8696"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M9.889 5.25h4.22c.467 0 .845.378.845.844v1.688h-5.91V6.094c0-.466.379-.844.845-.844z"
        clipRule="evenodd"
      />
      <path
        stroke="#7A8696"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M13.477 11.16v4.22M10.524 11.16v4.22"
      />
    </svg>
  )
}

export function Copy({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="#7A8696"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M6.25 13.75c-.699 0-1.048 0-1.324-.114a1.5 1.5 0 01-.812-.812C4 12.548 4 12.199 4 11.5V6.4c0-.84 0-1.26.163-1.581a1.5 1.5 0 01.656-.656C5.139 4 5.559 4 6.4 4h5.1c.699 0 1.048 0 1.324.114a1.5 1.5 0 01.812.812c.114.276.114.625.114 1.324M11.65 19h4.95c.84 0 1.26 0 1.581-.163a1.5 1.5 0 00.655-.656c.164-.32.164-.74.164-1.581v-4.95c0-.84 0-1.26-.163-1.581a1.5 1.5 0 00-.656-.656c-.32-.163-.74-.163-1.581-.163h-4.95c-.84 0-1.26 0-1.581.163a1.5 1.5 0 00-.656.656c-.163.32-.163.74-.163 1.581v4.95c0 .84 0 1.26.163 1.581a1.5 1.5 0 00.656.655c.32.164.74.164 1.581.164z"
      />
    </svg>
  )
}

export function Condition({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M11.8 12.5v-3M11.8 3.5v-2"
      />
      <path
        fillRule="evenodd"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M5.443 3.5h12.213c.33 0 .643.15.86.41l1.505 1.811a1.228 1.228 0 010 1.558l-1.505 1.81c-.217.261-.53.411-.86.411H5.443C4.812 9.5 4.3 8.962 4.3 8.3V4.7c0-.662.512-1.2 1.143-1.2zM18.157 18.5H5.945c-.33 0-.644-.15-.861-.41l-1.505-1.811a1.228 1.228 0 010-1.558l1.505-1.81c.216-.261.53-.411.86-.411h12.213c.63 0 1.143.538 1.143 1.2v3.6c0 .662-.512 1.2-1.143 1.2z"
        clipRule="evenodd"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M11.8 22.5v-4"
      />
    </svg>
  )
}

export function AlarmClock({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M5.7 4L3 6.667m18 0L18.3 4M6.6 18.222L4.8 20m12.6-1.778L19.2 20M12 9.333v3.556l1.8 1.778M12 20c1.91 0 3.74-.75 5.091-2.083A7.067 7.067 0 0019.2 12.89a7.067 7.067 0 00-2.109-5.028A7.246 7.246 0 0012 5.778c-1.91 0-3.74.749-5.091 2.083A7.067 7.067 0 004.8 12.889c0 1.886.759 3.695 2.109 5.028A7.246 7.246 0 0012 20z"
      />
    </svg>
  )
}

export function PlusCircle({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M19.763 7.077A9.197 9.197 0 017.077 19.764M14.02 3c1.01.23 1.973.63 2.85 1.183M3 14.02c.23 1.01.63 1.973 1.183 2.85M9.927 3c-1.01.23-1.974.63-2.85 1.183M4.183 7.077A9.143 9.143 0 003 9.927M11.973 9.927v4.093M9.927 11.973h4.093"
      />
    </svg>
  )
}

export function Plus({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M12 6v12m-6-6h12"
      />
    </svg>
  )
}

export function UserCheck({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M12 15.5H7.5c-1.396 0-2.093 0-2.661.172a4 4 0 00-2.667 2.667C2 18.907 2 19.604 2 21m14-3l2 2 4-4m-7.5-8.5a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
      />
    </svg>
  )
}

export function MessageCircle({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M7.5 12h.01M12 12h.01m4.49 0h.01M12 21a9 9 0 10-8.342-5.616c.081.2.122.3.14.381a.907.907 0 01.024.219c0 .083-.015.173-.045.353l-.593 3.558c-.062.373-.093.56-.035.694a.5.5 0 00.262.262c.135.058.321.027.694-.035l3.558-.593c.18-.03.27-.045.353-.045.081 0 .14.006.219.024.08.018.18.059.38.14A8.973 8.973 0 0012 21zm-4-9a.5.5 0 11-1 0 .5.5 0 011 0zm4.5 0a.5.5 0 11-1 0 .5.5 0 011 0zm4.5 0a.5.5 0 11-1 0 .5.5 0 011 0z"
      />
    </svg>
  )
}

export function PlusSquare({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M9.998 12H14M12 14.002V10"
      />
      <path
        fillRule="evenodd"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M18.174 19.831l1.951-1.95a3 3 0 00.879-2.123v-8.76a4.002 4.002 0 00-4.002-4.002H6.998a4.002 4.002 0 00-4.002 4.002v10.004a4.002 4.002 0 004.002 4.002h8.346a4.001 4.001 0 002.83-1.173z"
        clipRule="evenodd"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M15.002 21.003V17a2 2 0 012-2.001h4.003"
      />
    </svg>
  )
}

export function ChevronLeft({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.2"
      {...props}
    >
      <path d="M14 7l-5 5 5 5" />
    </svg>
  )
}

export function ChevronUp({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.2"
        d="M17 14l-5-5-5 5"
      />
    </svg>
  )
}

export function Check({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M18.485 6.17c.526.318.673.967.33 1.452l-7.727 10.903c-.09.127-.21.235-.349.315a1.225 1.225 0 01-.945.11 1.162 1.162 0 01-.422-.223l-5-4.194a1.018 1.018 0 01-.37-.726c-.015-.278.09-.55.294-.755.202-.206.485-.329.786-.342.301-.013.596.084.819.271l4.014 3.367 6.998-9.874c.165-.232.423-.395.718-.452.295-.057.602-.003.854.149z"
        clipRule="evenodd"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function CheckCircle({ ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="#1D0092"
      stroke="white"
      {...props}
    >
      <circle cx="12" cy="12" r="9" stroke="none" />
      <path
        d="M8.44531 12.3395L10.6123 14.5065L10.5983 14.4925L15.4873 9.60352"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ChevronDown({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M7 10l5 5 5-5"
      />
    </svg>
  )
}
;<svg width="26" height="24" viewBox="0 0 26 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path
    d="M13.4938 17V3"
    stroke="#494B4F"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
  <path
    d="M22.8752 17C22.8752 19.209 21.0084 21 18.7059 21H8.28259C5.98009 21 4.11328 19.209 4.11328 17"
    stroke="#494B4F"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
  <path
    d="M18.7056 12L13.4929 17.001L8.28125 12"
    stroke="#494B4F"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
</svg>

export function ArrowRight({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M19 12H5M14 17l5-5M14 7l5 5"
      />
    </svg>
  )
}

export function Instagram({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <g fill="currentColor" clipPath="url(#clip0_17546_84792)">
        <path d="M12 2.16c3.206 0 3.586.015 4.847.071 1.172.052 1.805.249 2.226.413a3.71 3.71 0 011.379.895c.421.422.68.82.895 1.378.164.422.36 1.06.412 2.227.057 1.265.07 1.645.07 4.847 0 3.206-.013 3.586-.07 4.846-.051 1.172-.248 1.805-.412 2.227-.216.558-.478.961-.895 1.378a3.69 3.69 0 01-1.379.895c-.421.165-1.059.361-2.226.413-1.266.056-1.645.07-4.847.07-3.206 0-3.586-.014-4.847-.07-1.172-.052-1.805-.248-2.226-.413a3.71 3.71 0 01-1.379-.895 3.691 3.691 0 01-.895-1.378c-.164-.422-.36-1.06-.412-2.227-.057-1.265-.07-1.645-.07-4.846 0-3.207.013-3.586.07-4.847.051-1.172.248-1.805.412-2.227.216-.558.478-.96.895-1.378.422-.422.82-.68 1.379-.895.421-.164 1.059-.361 2.226-.413 1.261-.056 1.64-.07 4.847-.07zM12 0C8.742 0 8.334.014 7.055.07 5.78.127 4.903.333 4.144.628a5.857 5.857 0 00-2.128 1.388A5.88 5.88 0 00.628 4.139C.333 4.903.127 5.775.07 7.05.014 8.334 0 8.742 0 12s.014 3.666.07 4.945c.057 1.275.263 2.152.558 2.911.31.792.717 1.463 1.388 2.128a5.866 5.866 0 002.123 1.383c.764.296 1.636.502 2.911.558 1.28.056 1.688.07 4.945.07 3.258 0 3.666-.014 4.946-.07 1.275-.056 2.151-.262 2.91-.558a5.866 5.866 0 002.124-1.383 5.866 5.866 0 001.383-2.123c.295-.764.501-1.636.558-2.911.056-1.28.07-1.688.07-4.945 0-3.258-.014-3.666-.07-4.946-.057-1.275-.263-2.151-.558-2.91a5.62 5.62 0 00-1.374-2.133A5.866 5.866 0 0019.861.633C19.097.338 18.225.13 16.95.075 15.666.015 15.258 0 12 0z" />
        <path d="M12 5.836A6.166 6.166 0 005.836 12 6.166 6.166 0 0012 18.164 6.166 6.166 0 0018.164 12 6.166 6.166 0 0012 5.836zm0 10.162A3.999 3.999 0 1112.001 8 3.999 3.999 0 0112 15.998zM19.847 5.591a1.44 1.44 0 11-2.879 0 1.44 1.44 0 012.879 0z" />
      </g>
      <defs>
        <clipPath id="clip0_17546_84792">
          <path fill="#fff" d="M0 0H24V24H0z" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Whatsapp({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fill="#3A9020"
        d="M0 24l1.687-6.163A11.867 11.867 0 01.1 11.891C.103 5.335 5.438 0 11.993 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L0 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372S5.95 7.788 5.95 9.251s1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"
      />
    </svg>
  )
}

export function Mail({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="#3510ca"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M21.5 18l-6.643-6m-5.714 0L2.5 18M2 7l8.165 5.715c.661.463.992.695 1.351.784a2 2 0 00.968 0c.36-.09.69-.32 1.351-.784L22 7M6.8 20h10.4c1.68 0 2.52 0 3.162-.327a3 3 0 001.311-1.311C22 17.72 22 16.88 22 15.2V8.8c0-1.68 0-2.52-.327-3.162a3 3 0 00-1.311-1.311C19.72 4 18.88 4 17.2 4H6.8c-1.68 0-2.52 0-3.162.327a3 3 0 00-1.311 1.311C2 6.28 2 7.12 2 8.8v6.4c0 1.68 0 2.52.327 3.162a3 3 0 001.311 1.311C4.28 20 5.12 20 6.8 20z"
      />
    </svg>
  )
}

export function LinkIcon({ ...props }: IconProps) {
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

export function Edit({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M5.293 15.618L15.619 5.293a1 1 0 011.413 0l1.676 1.675a1 1 0 010 1.414L8.381 18.706a.995.995 0 01-.706.294H5v-2.675c0-.265.105-.52.293-.707z"
        clipRule="evenodd"
      />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M13.75 7.16l3.09 3.09"
      />
    </svg>
  )
}

export function X({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        fill="currentColor"
        d="M16.75 8.881L15.869 8l-3.494 3.494L8.881 8 8 8.881l3.494 3.494L8 15.869l.881.881 3.494-3.494 3.494 3.494.881-.881-3.494-3.494 3.494-3.494z"
      />
    </svg>
  )
}

export function TextIcon({ ...props }: IconProps) {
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

export function ImageIcon({ ...props }: IconProps) {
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

export function Video({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M12 19.5v-15m-3.75 15v-3.75m0-7.5V4.5m7.5 15v-3.75m0-7.5V4.5M4.5 8.25h15m-15 7.5h15m0 .15V8.1c0-1.26 0-1.89-.245-2.371a2.25 2.25 0 00-.984-.984C17.79 4.5 17.16 4.5 15.9 4.5H8.1c-1.26 0-1.89 0-2.371.245a2.25 2.25 0 00-.984.984C4.5 6.209 4.5 6.839 4.5 8.1v7.8c0 1.26 0 1.89.245 2.371.216.424.56.768.984.984.481.245 1.111.245 2.371.245h7.8c1.26 0 1.89 0 2.371-.245a2.25 2.25 0 00.984-.983c.245-.482.245-1.112.245-2.372z"
      />
    </svg>
  )
}

export function Audio({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M8.551 16.502V7.768c0-.36 0-.541.065-.688a.756.756 0 01.269-.317c.134-.09.312-.119.669-.178l6.6-1.1c.48-.08.721-.12.908-.05a.75.75 0 01.389.33c.1.172.1.416.1.903v8.334m-9 1.5a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm9-1.5a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
      />
    </svg>
  )
}

export function PaperClip({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M19.464 11.173l-6.762 6.762a3.937 3.937 0 11-5.568-5.568l6.761-6.762a2.626 2.626 0 013.713 3.712l-6.497 6.497a1.312 1.312 0 11-1.856-1.857l5.701-5.7"
      />
    </svg>
  )
}

export function Emoji({ ...props }: IconProps) {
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

export function Bracket({ ...props }: IconProps) {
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

export function ChevronRight({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M8 20l8-8-8-8"
      />
    </svg>
  )
}

export function ChevronUpDown({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        stroke="#7A8696"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.125"
        d="M8 14.25L11.75 18l3.75-3.75M8 9.75L11.75 6l3.75 3.75"
      />
    </svg>
  )
}

export function AddUser({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M17 7H21"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 9V5"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 19.0002V20.0002C16 20.5522 15.552 21.0002 15 21.0002H3C2.448 21.0002 2 20.5522 2 20.0002V19.0002V18.9842C2 15.9582 5.458 13.9922 9 13.9922C12.542 13.9922 16 15.9592 16 18.9842"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.469 5.02278C12.8327 6.38649 12.8327 8.5975 11.469 9.96121C10.1053 11.3249 7.8943 11.3249 6.53059 9.96121C5.16688 8.5975 5.16688 6.38649 6.53059 5.02278C7.8943 3.65907 10.1053 3.65907 11.469 5.02278"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 7H21"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 9V5"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 19.0002V20.0002C16 20.5522 15.552 21.0002 15 21.0002H3C2.448 21.0002 2 20.5522 2 20.0002V19.0002V18.9842C2 15.9582 5.458 13.9922 9 13.9922C12.542 13.9922 16 15.9592 16 18.9842"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.469 5.02278C12.8327 6.38649 12.8327 8.5975 11.469 9.96121C10.1053 11.3249 7.8943 11.3249 6.53059 9.96121C5.16688 8.5975 5.16688 6.38649 6.53059 5.02278C7.8943 3.65907 10.1053 3.65907 11.469 5.02278"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DelUser({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M18 20V19C18 16.7909 16.2091 15 14 15H6C3.79086 15 2 16.7909 2 19V20"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="7"
        r="4"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 11H18"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 20V19C18 16.7909 16.2091 15 14 15H6C3.79086 15 2 16.7909 2 19V20"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="7"
        r="4"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 11H18"
        stroke="#323232"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Note({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M8.31217 7.76009C8.46409 7.91201 8.46409 8.15831 8.31217 8.31022C8.16026 8.46213 7.91396 8.46213 7.76204 8.31022C7.61013 8.15831 7.61013 7.91201 7.76204 7.76009C7.91396 7.60818 8.16026 7.60818 8.31217 7.76009"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.244 3.02509L10.093 3.00009C10.624 2.99509 11.135 3.20509 11.511 3.58009L20.415 12.4881C21.196 13.2691 21.196 14.5361 20.415 15.3171L15.321 20.4141C14.54 21.1961 13.272 21.1961 12.491 20.4141L3.58 11.5001C3.209 11.1291 3 10.6251 3 10.0991V7.28709C3 6.76109 3.209 6.25709 3.58 5.88609L5.86 3.60509C6.228 3.23709 6.725 3.02909 7.244 3.02509Z"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.31217 7.76009C8.46409 7.91201 8.46409 8.15831 8.31217 8.31022C8.16026 8.46213 7.91396 8.46213 7.76204 8.31022C7.61013 8.15831 7.61013 7.91201 7.76204 7.76009C7.91396 7.60818 8.16026 7.60818 8.31217 7.76009"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.244 3.02509L10.093 3.00009C10.624 2.99509 11.135 3.20509 11.511 3.58009L20.415 12.4881C21.196 13.2691 21.196 14.5361 20.415 15.3171L15.321 20.4141C14.54 21.1961 13.272 21.1961 12.491 20.4141L3.58 11.5001C3.209 11.1291 3 10.6251 3 10.0991V7.28709C3 6.76109 3.209 6.25709 3.58 5.88609L5.86 3.60509C6.228 3.23709 6.725 3.02909 7.244 3.02509Z"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DelNote({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M8.31048 7.76012C8.42182 7.87141 8.45515 8.03881 8.39492 8.18425C8.3347 8.32969 8.19278 8.42453 8.03536 8.42453C7.87795 8.42453 7.73603 8.32969 7.67581 8.18425C7.61558 8.03881 7.64891 7.87141 7.76025 7.76012C7.91221 7.60823 8.15852 7.60823 8.31048 7.76012"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.4654 9.53516L20.4176 12.4884C20.793 12.8636 21.004 13.3727 21.004 13.9035C21.004 14.4343 20.793 14.9433 20.4176 15.3186L15.3215 20.4207C14.9462 20.7964 14.437 21.0075 13.9059 21.0075C13.3749 21.0075 12.8656 20.7964 12.4903 20.4207L9.53711 17.4635"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5023 4.49609L4.49609 19.5023"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4659 6.5327L11.5106 3.57647C11.1346 3.20083 10.6236 2.9918 10.092 2.99616L7.24186 3.02124C6.72206 3.02539 6.22474 3.2338 5.85729 3.60148L3.57634 5.88343C3.20479 6.25525 2.99609 6.75938 2.99609 7.28502V10.0992C2.99635 10.6245 3.20504 11.1282 3.57634 11.4998L6.53757 14.461"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.31048 7.76012C8.42182 7.87141 8.45515 8.03881 8.39492 8.18425C8.3347 8.32969 8.19278 8.42453 8.03536 8.42453C7.87795 8.42453 7.73603 8.32969 7.67581 8.18425C7.61558 8.03881 7.64891 7.87141 7.76025 7.76012C7.91221 7.60823 8.15852 7.60823 8.31048 7.76012"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.4654 9.53516L20.4176 12.4884C20.793 12.8636 21.004 13.3727 21.004 13.9035C21.004 14.4343 20.793 14.9433 20.4176 15.3186L15.3215 20.4207C14.9462 20.7964 14.437 21.0075 13.9059 21.0075C13.3749 21.0075 12.8656 20.7964 12.4903 20.4207L9.53711 17.4635"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5023 4.49609L4.49609 19.5023"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.4659 6.5327L11.5106 3.57647C11.1346 3.20083 10.6236 2.9918 10.092 2.99616L7.24186 3.02124C6.72206 3.02539 6.22474 3.2338 5.85729 3.60148L3.57634 5.88343C3.20479 6.25525 2.99609 6.75938 2.99609 7.28502V10.0992C2.99635 10.6245 3.20504 11.1282 3.57634 11.4998L6.53757 14.461"
        stroke="#363940"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Bubble({ ...props }: IconProps) {
  return (
    <svg width="388" height="62" viewBox="0 0 388 62" fill="none" {...props}>
      <g clipPath="url(#clip0_70_4)">
        <path
          fill="#fff"
          fillRule="evenodd"
          d="M42.964 2c-1.54-2.667-5.389-2.667-6.928 0l-8.66 15H22.5C10.074 17 0 27.074 0 39.5S10.074 62 22.5 62h343c12.426 0 22.5-10.074 22.5-22.5S377.926 17 365.5 17H51.624l-8.66-15z"
          clipRule="evenodd"
        />
        <mask
          id="mask0_70_4"
          style={{ maskType: 'luminance' }}
          width="388"
          height="62"
          x="0"
          y="0"
          maskUnits="userSpaceOnUse"
        >
          <path
            fill="#fff"
            fillRule="evenodd"
            d="M42.964 2c-1.54-2.667-5.389-2.667-6.928 0l-8.66 15H22.5C10.074 17 0 27.074 0 39.5S10.074 62 22.5 62h343c12.426 0 22.5-10.074 22.5-22.5S377.926 17 365.5 17H51.624l-8.66-15z"
            clipRule="evenodd"
          />
        </mask>
        <g mask="url(#mask0_70_4)">
          <path
            fill="currentColor"
            d="M27.376 17v.75h.433l.216-.375-.65-.375zm24.248 0l-.65.375.217.375h.433V17zM35.386 1.625l-.54.938 1.298.75.541-.938-1.299-.75zm-1.623 2.813L32.68 6.313l1.3.75 1.082-1.875-1.3-.75zm-2.165 3.75l-1.083 1.874 1.299.75 1.083-1.874-1.3-.75zm-2.165 3.75l-1.083 1.874 1.299.75 1.082-1.874-1.299-.75zm-2.166 3.75l-.54.937 1.298.75.541-.938-1.299-.75zm.109.562h-1.22v1.5h1.22v-1.5zm-3.657 0H22.5v1.5h1.219v-1.5zm-1.219 0c-.34 0-.678.007-1.015.022l.065 1.498c.315-.013.632-.02.95-.02v-1.5zm-3.036.197a23.18 23.18 0 00-1.998.35l.324 1.464a21.633 21.633 0 011.868-.327l-.194-1.488zm-3.957.873c-.649.205-1.285.436-1.907.695l.575 1.385a21.6 21.6 0 011.782-.649l-.45-1.43zm-3.745 1.553c-.602.314-1.187.653-1.756 1.016l.807 1.264c.532-.34 1.08-.657 1.642-.95l-.693-1.33zm-3.417 2.18c-.536.413-1.054.848-1.553 1.305l1.014 1.106c.466-.427.951-.835 1.453-1.22l-.914-1.19zm-2.987 2.74a23.347 23.347 0 00-1.304 1.552l1.19.914c.385-.502.792-.987 1.22-1.453l-1.106-1.014zM2.89 27.005a23.216 23.216 0 00-1.016 1.756l1.33.693c.293-.562.61-1.11.95-1.642l-1.264-.807zM1.015 30.6c-.259.622-.49 1.258-.695 1.907l1.431.45c.191-.606.408-1.2.65-1.782L1.014 30.6zm-1.218 3.866a23.17 23.17 0 00-.35 1.998l1.487.194a21.67 21.67 0 01.327-1.868l-1.464-.324zm-.525 4.02c-.015.336-.022.674-.022 1.014h1.5c0-.318.007-.635.02-.95l-1.498-.065zM-.75 39.5c0 .34.007.678.022 1.015L.77 40.45c-.013-.315-.02-.632-.02-.95h-1.5zm.196 3.036c.089.675.206 1.342.35 1.998l1.465-.324a21.663 21.663 0 01-.327-1.868l-1.488.194zm.874 3.957c.205.649.436 1.285.695 1.907l1.385-.575a21.563 21.563 0 01-.649-1.782l-1.43.45zm1.553 3.745c.314.602.653 1.187 1.016 1.756l1.264-.807c-.34-.532-.657-1.08-.95-1.642l-1.33.693zm2.18 3.417c.413.536.849 1.054 1.305 1.553l1.106-1.014a21.89 21.89 0 01-1.22-1.453l-1.19.914zm2.74 2.987a23.34 23.34 0 001.552 1.304l.914-1.19a21.871 21.871 0 01-1.453-1.22l-1.014 1.106zm3.213 2.469c.569.363 1.154.702 1.756 1.016l.693-1.33c-.562-.293-1.11-.61-1.642-.95l-.807 1.264zm3.594 1.875c.622.258 1.258.49 1.907.694l.45-1.431c-.606-.191-1.2-.408-1.782-.65l-.575 1.387zm3.866 1.218a23.18 23.18 0 001.998.35l.194-1.488a21.633 21.633 0 01-1.868-.327l-.324 1.465zm4.02.524c.336.015.674.022 1.014.022v-1.5c-.318 0-.635-.007-.95-.02l-.065 1.498zm1.014.022h.997v-1.5H22.5v1.5zm2.991 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5H29.48v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5H53.41v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5H77.34v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0H91.3v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5H296.7v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.995v-1.5h-1.995v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.989 0h1.994v-1.5h-1.994v1.5zm3.988 0h1.994v-1.5h-1.994v1.5zm3.988 0h.998v-1.5h-.998v1.5zm.998 0c.34 0 .678-.007 1.015-.022l-.065-1.498c-.315.013-.632.02-.95.02v1.5zm3.036-.197a23.206 23.206 0 001.998-.35l-.324-1.464a21.58 21.58 0 01-1.868.327l.194 1.487zm3.957-.873a22.936 22.936 0 001.907-.694l-.575-1.386c-.582.241-1.176.458-1.782.649l.45 1.43zm3.745-1.553a23.084 23.084 0 001.756-1.016l-.807-1.264c-.532.34-1.08.657-1.642.95l.693 1.33zm3.417-2.18a23.735 23.735 0 001.553-1.305l-1.014-1.106c-.466.428-.951.835-1.453 1.22l.914 1.19zm2.987-2.74c.456-.498.892-1.016 1.304-1.552l-1.189-.914c-.386.502-.793.987-1.221 1.453l1.106 1.014zm2.469-3.213c.363-.569.702-1.154 1.016-1.756l-1.33-.693c-.293.562-.611 1.11-.95 1.642l1.264.807zm1.874-3.594c.259-.622.49-1.258.695-1.907l-1.431-.45a21.71 21.71 0 01-.649 1.782l1.385.575zm1.218-3.866c.145-.656.262-1.323.351-1.998l-1.488-.194a21.67 21.67 0 01-.327 1.868l1.464.324zm.525-4.02c.015-.336.022-.674.022-1.014h-1.5c0 .318-.007.635-.02.95l1.498.065zm.022-1.014c0-.34-.007-.678-.022-1.015l-1.498.065c.013.315.02.632.02.95h1.5zm-.196-3.036a23.454 23.454 0 00-.351-1.998l-1.464.324c.135.613.245 1.236.327 1.868l1.488-.194zm-.874-3.957a23.044 23.044 0 00-.695-1.907l-1.385.575c.241.581.458 1.176.649 1.782l1.431-.45zm-1.553-3.745a23.405 23.405 0 00-1.016-1.756l-1.264.807c.339.532.657 1.08.95 1.642l1.33-.693zm-2.181-3.417a23.435 23.435 0 00-1.304-1.553l-1.106 1.014c.428.466.835.951 1.221 1.453l1.189-.914zm-2.738-2.987a23.735 23.735 0 00-1.553-1.304l-.914 1.19c.502.385.987.793 1.453 1.22l1.014-1.106zm-3.214-2.469a23.084 23.084 0 00-1.756-1.016l-.693 1.33c.562.293 1.11.61 1.642.95l.807-1.264zm-3.594-1.874a22.936 22.936 0 00-1.907-.695l-.45 1.431c.606.191 1.2.408 1.782.65l.575-1.386zm-3.866-1.218a23.206 23.206 0 00-1.998-.35l-.194 1.487a21.58 21.58 0 011.868.327l.324-1.464zm-4.019-.525a23.598 23.598 0 00-1.015-.022v1.5c.318 0 .635.007.95.02l.065-1.498zm-1.015-.022h-1.006v1.5h1.006v-1.5zm-3.018 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.025 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.025 0h-2.012v1.5h2.012v-1.5zm-4.024 0H231.7v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.025 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0H82.81v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.025 0H70.74v1.5h2.011v-1.5zm-4.023 0h-2.013v1.5h2.013v-1.5zm-4.025 0H62.69v1.5h2.013v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-2.012v1.5h2.012v-1.5zm-4.024 0h-1.006v1.5h1.006v-1.5zm-.356.375l-.541-.938-1.3.75.542.938 1.299-.75zm-1.624-2.813l-1.082-1.874-1.3.75 1.083 1.874 1.3-.75zm-2.165-3.75l-1.082-1.874-1.3.75 1.083 1.874 1.299-.75zm-2.165-3.75l-1.083-1.875-1.299.75 1.083 1.875 1.299-.75zm-2.165-3.75l-.541-.937-1.3.75.542.938 1.299-.75zm-.541-.937a4.818 4.818 0 00-.75-.985l-1.066 1.056c.193.194.367.42.517.679l1.299-.75zM40.728-.591a4.823 4.823 0 00-2.456 0l.383 1.45a3.323 3.323 0 011.69 0l.383-1.45zM36.136.64a4.818 4.818 0 00-.75.985l1.3.75c.149-.259.323-.485.516-.679L36.136.64zM27.376 17v1.5h.866l.433-.75-1.3-.75zm24.248 0l-1.299.75.433.75h.866V17zM34.737 1.25l-.541.938 2.598 1.5.54-.938-2.597-1.5zm-1.624 2.813l-1.082 1.875 2.598 1.5 1.082-1.875-2.598-1.5zm-2.165 3.75l-1.082 1.875 2.598 1.5 1.082-1.876-2.598-1.5zm-2.165 3.75L27.7 13.437l2.599 1.5 1.082-1.874-2.598-1.5zm-2.165 3.75l-.541.937 2.598 1.5.54-.938-2.597-1.5zm.758.187h-1.22v3h1.22v-3zm-3.657 0H22.5v3h1.219v-3zm-1.219 0c-.35 0-.7.008-1.047.022l.129 2.998c.304-.013.61-.02.918-.02v-3zm-3.133.203c-.697.09-1.385.212-2.062.361l.646 2.93a20.94 20.94 0 011.804-.316l-.388-2.975zm-4.086.902c-.669.21-1.326.45-1.968.717l1.149 2.77a20.815 20.815 0 011.72-.626l-.9-2.861zm-3.866 1.603c-.62.324-1.226.674-1.813 1.049l1.614 2.529a20.967 20.967 0 011.586-.918l-1.387-2.66zM7.888 20.46c-.554.426-1.088.875-1.602 1.346l2.027 2.212c.45-.413.918-.806 1.403-1.18L7.888 20.46zm-3.083 2.826c-.47.515-.92 1.05-1.346 1.603l2.379 1.828a21.1 21.1 0 011.179-1.403l-2.212-2.027zm-2.548 3.317a23.97 23.97 0 00-1.049 1.813l2.66 1.387c.283-.543.59-1.072.918-1.585l-2.53-1.615zm-1.935 3.71c-.267.643-.506 1.3-.717 1.97l2.861.9c.185-.584.394-1.158.627-1.72l-2.771-1.15zm-1.258 3.993a23.91 23.91 0 00-.361 2.062l2.975.388c.08-.61.185-1.212.316-1.804l-2.93-.646zm-.542 4.148c-.014.347-.022.696-.022 1.047h3c0-.308.007-.614.02-.918l-2.998-.129zM-1.5 39.5c0 .35.008.7.022 1.047l2.998-.129c-.013-.304-.02-.61-.02-.918h-3zm.203 3.133c.09.697.212 1.385.361 2.062l2.93-.646a20.92 20.92 0 01-.316-1.804l-2.975.388zm.902 4.086c.21.669.45 1.326.717 1.968l2.77-1.149a20.836 20.836 0 01-.626-1.72l-2.861.9zm1.603 3.866c.324.62.674 1.226 1.049 1.813l2.529-1.615a20.98 20.98 0 01-.918-1.585l-2.66 1.387zm2.251 3.527c.426.554.875 1.088 1.346 1.602l2.212-2.027c-.413-.45-.806-.918-1.18-1.403L3.46 54.112zm2.827 3.083c.514.47 1.048.92 1.602 1.346l1.828-2.379a21.125 21.125 0 01-1.403-1.179l-2.027 2.212zm3.316 2.548c.588.375 1.192.725 1.813 1.049l1.387-2.66a20.967 20.967 0 01-1.585-.918l-1.615 2.53zm3.71 1.935c.643.267 1.3.506 1.97.717l.9-2.861a20.815 20.815 0 01-1.72-.627l-1.15 2.771zm3.993 1.258c.677.15 1.365.27 2.062.361l.388-2.975a20.94 20.94 0 01-1.804-.316l-.646 2.93zm4.148.542c.347.014.696.022 1.047.022v-3c-.308 0-.614-.007-.918-.02l-.129 2.998zm1.047.022h.997v-3H22.5v3zm2.991 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3H29.48v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3H53.41v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3H77.34v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0H91.3v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3H296.7v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.995v-3h-1.995v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.989 0h1.994v-3h-1.994v3zm3.988 0h1.994v-3h-1.994v3zm3.988 0h.998v-3h-.998v3zm.998 0c.351 0 .7-.008 1.047-.022l-.129-2.998c-.304.013-.61.02-.918.02v3zm3.133-.203c.697-.09 1.385-.212 2.062-.361l-.646-2.93a21 21 0 01-1.804.316l.388 2.975zm4.086-.902a23.83 23.83 0 001.968-.717l-1.149-2.77c-.562.232-1.136.441-1.721.626l.902 2.861zm3.866-1.603a23.882 23.882 0 001.813-1.049l-1.615-2.529c-.513.328-1.042.635-1.585.918l1.387 2.66zm3.527-2.251a24.08 24.08 0 001.602-1.346l-2.027-2.212c-.45.413-.918.806-1.403 1.18l1.828 2.378zm3.083-2.826c.471-.515.92-1.05 1.346-1.603l-2.379-1.828c-.373.485-.766.953-1.179 1.403l2.212 2.028zm2.548-3.317c.375-.587.725-1.192 1.049-1.813l-2.66-1.387c-.283.543-.59 1.072-.918 1.585l2.529 1.615zm1.935-3.71c.267-.643.506-1.3.717-1.97l-2.861-.9c-.185.584-.394 1.158-.627 1.72l2.771 1.15zm1.258-3.993c.149-.677.27-1.365.361-2.062l-2.975-.388c-.079.61-.185 1.212-.316 1.804l2.93.646zm.542-4.148c.014-.347.022-.696.022-1.047h-3c0 .308-.007.614-.02.918l2.998.129zm.022-1.047c0-.35-.008-.7-.022-1.047l-2.998.129c.013.304.02.61.02.918h3zm-.203-3.133a24.137 24.137 0 00-.361-2.062l-2.93.646c.131.593.237 1.194.316 1.804l2.975-.388zm-.902-4.086c-.211-.669-.45-1.326-.717-1.968l-2.771 1.149c.233.562.442 1.136.627 1.72l2.861-.9zm-1.603-3.866a23.988 23.988 0 00-1.049-1.813l-2.529 1.614c.328.514.635 1.043.918 1.586l2.66-1.387zm-2.251-3.527a24.354 24.354 0 00-1.346-1.603l-2.212 2.028c.413.45.806.918 1.179 1.403l2.379-1.828zm-2.827-3.083a24.08 24.08 0 00-1.602-1.346l-1.828 2.379c.485.373.953.766 1.403 1.179l2.027-2.212zm-3.316-2.548a23.882 23.882 0 00-1.813-1.049l-1.387 2.66c.543.283 1.072.59 1.585.918l1.615-2.53zm-3.711-1.935a23.83 23.83 0 00-1.968-.717l-.902 2.861c.585.185 1.159.394 1.721.627l1.149-2.771zm-3.992-1.258c-.677-.15-1.365-.27-2.062-.361l-.388 2.975a21 21 0 011.804.316l.646-2.93zm-4.148-.542a24.403 24.403 0 00-1.047-.022v3c.308 0 .614.007.918.02l.129-2.998zM365.5 15.5h-1.006v3h1.006v-3zm-3.018 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.025 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.025 0h-2.012v3h2.012v-3zm-4.024 0H231.7v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.025 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0H82.81v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.025 0H70.74v3h2.011v-3zm-4.023 0h-2.013v3h2.013v-3zm-4.025 0H62.69v3h2.013v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-2.012v3h2.012v-3zm-4.024 0h-1.006v3h1.006v-3zm.293.75l-.54-.938-2.599 1.5.541.938 2.598-1.5zM51.3 13.437l-1.083-1.874-2.598 1.5 1.083 1.874 2.598-1.5zm-2.165-3.75l-1.083-1.874-2.598 1.5 1.082 1.874 2.599-1.5zm-2.166-3.75l-1.082-1.875-2.598 1.5 1.082 1.875 2.598-1.5zm-2.165-3.75l-.54-.937-2.599 1.5.541.938 2.598-1.5zm-.54-.937a5.562 5.562 0 00-.868-1.138l-2.13 2.112c.147.148.282.323.4.526l2.597-1.5zm-3.345-2.566a5.572 5.572 0 00-2.838 0l.765 2.9c.427-.112.881-.112 1.308 0l.765-2.9zM35.604.112c-.33.332-.621.712-.867 1.138l2.598 1.5c.117-.203.252-.378.4-.526L35.603.112z"
          />
        </g>
      </g>
      <defs>
        <clipPath id="clip0_70_4">
          <path fill="#fff" d="M0 0H388V62H0z" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function IconError({ ...props }: IconProps) {
  return (
    <svg width={16} height={16} viewBox="0 0 18 18" fill="none" {...props}>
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

export function Checkmark({ ...props }: IconProps) {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" {...props}>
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

export function Info({ ...props }: IconProps) {
  return (
    <svg width={16} height={16} viewBox="0 0 18 18" fill="none" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 15C5.686 15 3 12.314 3 9C3 5.686 5.686 3 9 3C12.314 3 15 5.686 15 9C15 12.314 12.314 15 9 15ZM8.997 5.73047C8.52781 5.73047 8.14701 6.11127 8.15041 6.58047C8.15041 7.04967 8.53121 7.43047 9.0004 7.43047C9.4696 7.43047 9.85039 7.04967 9.85039 6.58047C9.85039 6.11127 9.4696 5.73047 8.997 5.73047ZM9.75 9C9.75 8.58579 9.41421 8.25 9 8.25C8.58579 8.25 8.25 8.58579 8.25 9V12.3334C8.25 12.7476 8.58579 13.0834 9 13.0834C9.41421 13.0834 9.75 12.7476 9.75 12.3334V9Z"
      />
    </svg>
  )
}

export function Delete({ stroke = '#323232', fill = 'none', ...props }: IconProps) {
  return (
    <svg width={32} height={32} viewBox="0 0 32 32" fill={fill} stroke={stroke} {...props}>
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

export function Warning({ fill = '#e8eaed', ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill={fill}
      viewBox="0 -960 960 960"
      {...props}
    >
      <path d="M40-120l440-760 440 760H40zm138-80h604L480-720 178-200zm302-40q17 0 28.5-11.5T520-280q0-17-11.5-28.5T480-320q-17 0-28.5 11.5T440-280q0 17 11.5 28.5T480-240zm-40-120h80v-200h-80v200zm40-100z" />
    </svg>
  )
}

export function Clock({ stroke = '#363940', ...props }: IconProps) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" {...props}>
      <path
        d="M3.65664 2.19336L1.46289 4.38711M16.0879 4.38711L13.8941 2.19336M4.38789 13.8934L2.92539 15.3559M13.1629 13.8934L14.6254 15.3559M8.77539 6.58086V9.50586L10.2379 10.9684M8.77539 15.3559C10.3269 15.3559 11.8149 14.7395 12.912 13.6424C14.0091 12.5453 14.6254 11.0574 14.6254 9.50586C14.6254 7.95434 14.0091 6.46637 12.912 5.36928C11.8149 4.2722 10.3269 3.65586 8.77539 3.65586C7.22387 3.65586 5.7359 4.2722 4.63882 5.36928C3.54173 6.46637 2.92539 7.95434 2.92539 9.50586C2.92539 11.0574 3.54173 12.5453 4.63882 13.6424C5.7359 14.7395 7.22387 15.3559 8.77539 15.3559Z"
        stroke={stroke}
        strokeWidth="1.09688"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Ellipse({ fill = '#E8EBF1', ...props }: IconProps) {
  return (
    <svg width="7" height="7" fill="none" viewBox="0 0 7 7" {...props}>
      <circle cx="3.5" cy="3.5" r="3.5" fill="currentFill" />
    </svg>
  )
}

export function Clean({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" {...props}>
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.732 38.242c4.055 3.835 7.865 4.258 7.865 4.258c3.178-2.839 4.91-5.375 6.842-10.807c0 0-7.548-7.321-9.091-9.625c0 0-3.509 1.8-6.223 2.048c-2.045.187-5.536-.86-5.536-.86c.028 2.918 2.023 11.088 6.143 14.986"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.348 22.068c1.903-1.076 5.383-3.554 6.994-2.15a26 26 0 0 1 3.477 3.421c1.099 1.434-.418 5.077-1.38 8.354"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M26.055 21.448C29.422 18.428 42.411 5.5 42.411 5.5M7.03 30.106c4.237.317 7.03-.612 7.03-.612m-3.142 7.893c6.19-.867 8.333-3.97 8.333-3.97"
      />
    </svg>
  )
}

export function MessageDotsCircle({ ...props }: IconProps) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" {...props}>
      <path
        d="M5.625 9H5.6325M9 9H9.0075M12.375 9H12.3825M9 15.75C12.7279 15.75 15.75 12.7279 15.75 9C15.75 5.27208 12.7279 2.25 9 2.25C5.27208 2.25 2.25 5.27208 2.25 9C2.25 9.89786 2.4253 10.7548 2.74355 11.5384C2.80446 11.6884 2.83491 11.7633 2.8485 11.824C2.86179 11.8833 2.86665 11.9271 2.86666 11.9879C2.86666 12.05 2.85539 12.1177 2.83283 12.253L2.3881 14.9214C2.34152 15.2009 2.31824 15.3406 2.36157 15.4416C2.3995 15.53 2.46996 15.6005 2.55839 15.6384C2.65942 15.6818 2.79914 15.6585 3.07857 15.6119L5.74699 15.1672C5.88231 15.1446 5.94998 15.1333 6.0121 15.1333C6.07286 15.1334 6.11675 15.1382 6.17604 15.1515C6.23666 15.1651 6.31164 15.1955 6.46162 15.2565C7.24523 15.5747 8.10214 15.75 9 15.75ZM6 9C6 9.20711 5.83211 9.375 5.625 9.375C5.41789 9.375 5.25 9.20711 5.25 9C5.25 8.79289 5.41789 8.625 5.625 8.625C5.83211 8.625 6 8.79289 6 9ZM9.375 9C9.375 9.20711 9.20711 9.375 9 9.375C8.79289 9.375 8.625 9.20711 8.625 9C8.625 8.79289 8.79289 8.625 9 8.625C9.20711 8.625 9.375 8.79289 9.375 9ZM12.75 9C12.75 9.20711 12.5821 9.375 12.375 9.375C12.1679 9.375 12 9.20711 12 9C12 8.79289 12.1679 8.625 12.375 8.625C12.5821 8.625 12.75 8.79289 12.75 9Z"
        stroke="currentColor"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="transparent"
      />
    </svg>
  )
}

export function EditTextInput({ ...props }: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M10.8333 15.8346H5C3.61929 15.8346 2.5 14.7153 2.5 13.3346V6.66797C2.5 5.28726 3.61929 4.16797 5 4.16797H10.8333"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3327 1.66797V18.3346"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.334 15.8346H15.0007C16.3814 15.8346 17.5007 14.7153 17.5007 13.3346V6.66797C17.5007 5.28726 16.3814 4.16797 15.0007 4.16797H13.334"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83398 8.33464H9.16732"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.50065 8.33203V11.6654"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Line({ ...props }: IconProps) {
  return (
    <svg
      width="73"
      height="1"
      viewBox="0 0 73 1"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <line y1="0.5" x2="73" y2="0.5" stroke="currentColor" strokeDasharray="2 2" />
    </svg>
  )
}

export function Undo({ className, width = 24, height = 24, fill = 'none', ...props }: IconProps) {
  return (
    <svg
      stroke="currentColor"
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

export function EyeVisible({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      stroke="currentColor"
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

export function Desktop({
  className,
  width = 24,
  height = 24,
  fill = 'none',
  ...props
}: IconProps) {
  return (
    <svg
      stroke="currentColor"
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
      stroke="currentColor"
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

export function ButtonCursor({ ...props }: IconProps) {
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

export function PageDivider({ ...props }: IconProps) {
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

export function OrderedList({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M2.5 16H4.5V16.5H3.5V17.5H4.5V18H2.5V19H5.5V15H2.5V16ZM3.5 9H4.5V5H2.5V6H3.5V9ZM2.5 11H4.3L2.5 13.1V14H5.5V13H3.7L5.5 10.9V10H2.5V11ZM7.5 6V8H21.5V6H7.5ZM7.5 18H21.5V16H7.5V18ZM7.5 13H21.5V11H7.5V13Z" />
    </svg>
  )
}

export function UnorderedList({ ...props }: IconProps) {
  return (
    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M4 10.5C3.2 10.5 2.5 11.2 2.5 12C2.5 12.8 3.2 13.5 4 13.5C4.8 13.5 5.5 12.8 5.5 12C5.5 11.2 4.8 10.5 4 10.5ZM4 5.5C3.2 5.5 2.5 6.2 2.5 7C2.5 7.8 3.2 8.5 4 8.5C4.8 8.5 5.5 7.8 5.5 7C5.5 6.2 4.8 5.5 4 5.5ZM4 15.5C3.2 15.5 2.5 16.2 2.5 17C2.5 17.8 3.2 18.5 4 18.5C4.8 18.5 5.5 17.8 5.5 17C5.5 16.2 4.8 15.5 4 15.5ZM7.5 6V8H21.5V6H7.5ZM7.5 18H21.5V16H7.5V18ZM7.5 13H21.5V11H7.5V13Z" />
    </svg>
  )
}

export function AlignRight({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      stroke="currentColor"
      fill="none"
      viewBox="0 0 24 24"
      fillRule="evenodd"
      clipRule="evenodd"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M17 10L3 10L3 6L17 6L17 10Z" />
      <path d="M17 18L9 18L9 14L17 14L17 18Z" />
      <path d="M21 20V4" />
    </svg>
  )
}

export function AlignCenter({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      stroke="currentColor"
      fill="none"
      viewBox="0 0 24 24"
      fillRule="evenodd"
      clipRule="evenodd"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M19 10L5 10L5 6L19 6L19 10Z" />
      <path d="M16 18L8 18L8 14L16 14L16 18Z" />
      <path d="M12 4V6" />
      <path d="M12 10V14" />
      <path d="M12 18V20" />
    </svg>
  )
}

export function AlignLeft({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      stroke="currentColor"
      fill="none"
      viewBox="0 0 24 24"
      fillRule="evenodd"
      clipRule="evenodd"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M7 14H21V18H7V14Z" />
      <path d="M7 6H15V10H7V6Z" />
      <path d="M3 4V 20" />
    </svg>
  )
}

export function TextInput({ ...props }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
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

export function InfoOutlined({ ...props }: IconProps) {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path
        d="M8 14V14C4.686 14 2 11.314 2 8V8C2 4.686 4.686 2 8 2V2C11.314 2 14 4.686 14 8V8C14 11.314 11.314 14 8 14Z"
        fillRule="evenodd"
        clipRule="evenodd"
      />
      <path d="M8.00064 5.33341C7.90864 5.33341 7.83397 5.40808 7.83464 5.50008C7.83464 5.59208 7.9093 5.66675 8.0013 5.66675C8.0933 5.66675 8.16797 5.59208 8.16797 5.50008C8.16797 5.40808 8.0933 5.33341 8.00064 5.33341" />
      <path d="M8.0013 8V11.3333" />
    </svg>
  )
}

export function DiagonalLineIcon({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      {...props}
    >
      <line x1="1.70711" y1="1.29289" x2="22.7071" y2="22.2929" />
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

export function StarlightIcon({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      fillRule="evenodd"
      clipRule="evenodd"
      fill="none"
      {...props}
    >
      <path d="M2.99609 16.7941C5.20615 16.7941 6.99776 18.5858 6.99776 20.7958C6.99776 18.5858 8.78937 16.7941 10.9994 16.7941C8.78937 16.7941 6.99776 15.0025 6.99776 12.7925C6.99776 15.0025 5.20615 16.7941 2.99609 16.7941Z" />
      <path d="M13 13.7927C15.2101 13.7927 17.0017 15.5843 17.0017 17.7943C17.0017 15.5843 18.7933 13.7927 21.0033 13.7927C18.7933 13.7927 17.0017 12.0011 17.0017 9.79102C17.0017 12.0011 15.2101 13.7927 13 13.7927V13.7927Z" />
      <path d="M7 6.78975C9.21006 6.78975 11.0017 8.58136 11.0017 10.7914C11.0017 8.58136 12.7933 6.78975 15.0033 6.78975C12.7933 6.78975 11.0017 4.99815 11.0017 2.78809C11.0017 4.99815 9.21006 6.78975 7 6.78975Z" />
    </svg>
  )
}

export function TextSquareIcon({ ...props }: IconProps) {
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

export function DownloadIcon({ ...props }: IconProps) {
  return (
    <svg
      width="26"
      height="24"
      viewBox="0 0 26 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M13.4938 17V3"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.8752 17C22.8752 19.209 21.0084 21 18.7059 21H8.28259C5.98009 21 4.11328 19.209 4.11328 17"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.7056 12L13.4929 17.001L8.28125 12"
        stroke="#494B4F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ArrowDownSmallBlue({ ...props }: IconProps) {
  return (
    <svg
      width="10"
      height="6"
      viewBox="0 0 10 6"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M1 1L5 5L9 1"
        stroke="#20009E"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function RefreshIcon({ ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="25"
      viewBox="0 0 24 25"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke="#494B4F"
      strokeWidth="1.5"
      {...props}
    >
      <path
        d="M19.332 7.293C17.701 5 15.028 3.5 12 3.5C7.029 3.5 3 7.529 3 12.5C3 13.039 3.056 13.564 3.147 14.076"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4.42578 20.094V17.707H6.81478" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M4.66797 17.7071C6.29897 20.0001 8.97197 21.5001 12 21.5001C16.971 21.5001 21 17.4711 21 12.5001C21 11.9611 20.944 11.4361 20.853 10.9241"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M19.5765 4.90601V7.29301H17.1875" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function DotsIcon(props: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke="#323232"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M11.997 17.5024C11.7219 17.5024 11.4968 17.7275 11.4998 18.0026C11.4998 18.2778 11.7249 18.5029 12 18.5029C12.2751 18.5029 12.5002 18.2778 12.5002 18.0026C12.5002 17.7275 12.2751 17.5024 11.997 17.5024" />
      <path d="M11.997 11.5C11.7219 11.5 11.4968 11.7251 11.4998 12.0002C11.4998 12.2753 11.7249 12.5004 12 12.5004C12.2751 12.5004 12.5002 12.2753 12.5002 12.0002C12.5002 11.7251 12.2751 11.5 11.997 11.5" />
      <path d="M11.997 5.49756C11.7219 5.49756 11.4968 5.72265 11.4998 5.99777C11.4998 6.27288 11.7249 6.49798 12 6.49798C12.2751 6.49798 12.5002 6.27288 12.5002 5.99777C12.5002 5.72265 12.2751 5.49756 11.997 5.49756" />
    </svg>
  )
}

export function ArchiveDisableIcon(props: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        id="Path"
        d="M21 11V19C21 20.105 20.105 21 19 21H5C3.895 21 3 20.105 3 19V5C3 3.895 3.895 3 5 3H11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_2"
        d="M16 3L20 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_3"
        d="M16 7L20 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_4"
        d="M3 15H7.382C7.761 15 8.107 15.214 8.276 15.553L8.723 16.447C8.893 16.786 9.239 17 9.618 17H14.382C14.761 17 15.107 16.786 15.276 16.447L15.723 15.553C15.893 15.214 16.239 15 16.618 15H21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LockIcon(props: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        id="Path"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17 21H7C5.895 21 5 20.105 5 19V11C5 9.895 5.895 9 7 9H17C18.105 9 19 9.895 19 11V19C19 20.105 18.105 21 17 21Z"
        stroke="currentColor"
        strokeWidth="1.4655"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_2"
        d="M16 9V7C16 4.791 14.209 3 12 3V3C9.791 3 8 4.791 8 7V9"
        stroke="currentColor"
        strokeWidth="1.4031"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id="Path_3"
        d="M11.998 14.5C11.722 14.5 11.498 14.724 11.5 15C11.5 15.276 11.724 15.5 12 15.5C12.276 15.5 12.5 15.276 12.5 15C12.5 14.724 12.276 14.5 11.998 14.5"
        stroke="currentColor"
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

export function PlayIcon({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M0 1.41358C0 0.766139 0 0.442417 0.134993 0.26397C0.252596 0.10851 0.432348 0.0123103 0.626932 0.000692043C0.850291 -0.0126442 1.11964 0.166924 1.65835 0.52606L8.66872 5.19964C9.11384 5.49639 9.33641 5.64477 9.41396 5.83178C9.48177 5.99528 9.48177 6.17904 9.41396 6.34254C9.33641 6.52956 9.11384 6.67793 8.66872 6.97468L1.65835 11.6483C1.11964 12.0074 0.850291 12.187 0.626932 12.1736C0.432348 12.162 0.252596 12.0658 0.134993 11.9104C0 11.7319 0 11.4082 0 10.7607V1.41358Z" />
    </svg>
  )
}

export function AudioPause({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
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

export function AudioMicrophone({ width = 24, height = 24, ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      fillRule="evenodd"
      clipRule="evenodd"
      stroke="currentColor"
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

export function ClickmaxIcon({ width = 36, height = 16, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={16}
      viewBox="0 0 32 16"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19.7406 8.27365L15.2935 1.32617H19.24L23.5226 8.27365L18.9934 15.1503H15.0469L19.7406 8.27365Z" />
      <path d="M27.3063 8.20096L31.7533 15.1484L27.8068 15.1484L23.5243 8.20096L28.0535 1.32433L32 1.32433L27.3063 8.20096Z" />
      <path d="M14.2108 10.9559C13.9768 11.4959 13.6798 12.0358 13.3198 12.5758C12.9779 13.1157 12.5369 13.6017 11.9969 14.0336C11.4749 14.4656 10.845 14.8166 10.107 15.0866C9.36904 15.3565 8.51409 15.4915 7.54213 15.4915C6.13821 15.4915 4.97726 15.2485 4.05931 14.7626C3.14136 14.2586 2.40339 13.6377 1.84542 12.8997C1.28745 12.1438 0.891468 11.3249 0.65748 10.443C0.441491 9.56103 0.333496 8.7421 0.333496 7.98617C0.333496 7.23023 0.441491 6.4113 0.65748 5.52938C0.891468 4.64745 1.28745 3.83752 1.84542 3.09959C2.40339 2.36165 3.14136 1.74971 4.05931 1.26375C4.97726 0.759791 6.13821 0.507812 7.54213 0.507812C8.56808 0.507812 9.45004 0.642801 10.188 0.912777C10.944 1.18275 11.5829 1.53372 12.1049 1.96569C12.6269 2.39765 13.0589 2.90161 13.4008 3.47756C13.7428 4.03551 14.0218 4.61146 14.2378 5.20541L10.998 5.96134C10.854 5.54738 10.692 5.17841 10.512 4.85444C10.332 4.51247 10.107 4.22449 9.83702 3.99051C9.56703 3.73853 9.24305 3.54955 8.86507 3.42356C8.50509 3.27957 8.06411 3.20758 7.54213 3.20758C6.91217 3.20758 6.35419 3.33357 5.86822 3.58555C5.40024 3.81953 5.00426 4.1525 4.68028 4.58446C4.35629 5.01642 4.11331 5.52038 3.95131 6.09633C3.78932 6.67228 3.70833 7.30223 3.70833 7.98617C3.70833 8.67011 3.78032 9.30905 3.92432 9.903C4.08631 10.479 4.3293 10.9829 4.65328 11.4149C4.97726 11.8288 5.37324 12.1618 5.84122 12.4138C6.3272 12.6478 6.89417 12.7648 7.54213 12.7648C8.02811 12.7648 8.45109 12.6928 8.81107 12.5488C9.18905 12.4048 9.51304 12.2158 9.78302 11.9818C10.071 11.7298 10.314 11.4419 10.512 11.1179C10.71 10.7939 10.881 10.461 11.025 10.119L14.2108 10.9559Z" />
    </svg>
  )
}
