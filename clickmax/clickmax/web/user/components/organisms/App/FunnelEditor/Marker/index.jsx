function MarkerBase ({ id, className, children }) {
  return (
    <marker
      className={className || 'react-flow__arrowhead'}
      id={id}
      markerWidth="9"
      markerHeight="20"
      viewBox="0 0 9 14"
      orient="auto"
      markerUnits="userSpaceOnUse"
      refX="7"
      refY="7"
    >
      {children}
    </marker>
  )
}

<svg width="9" height="14" fill="none" xmlns="http://www.w3.org/2000/svg">
</svg>

export function Marker ({ color, id }) {
  return (
    <svg className="absolute -top-[100000px]">
      <defs>
        <MarkerBase id={id}>
          <path
            d="M1 1L7 7L1 13"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            fill="none"
            />
        </MarkerBase>
      </defs>
    </svg>
  )
}
