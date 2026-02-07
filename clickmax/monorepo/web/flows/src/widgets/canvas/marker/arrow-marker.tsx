type MarkerProps = React.ComponentProps<'svg'>

export default function ArrowMarker({ ...props }: MarkerProps) {
  return (
    <svg style={{ position: 'absolute', top: 0, left: 0 }} {...props}>
      <defs>
        <marker
          id="arrow-marker-blue"
          viewBox="0 0 12 22"
          markerHeight={22}
          markerWidth={12}
          refX={4}
          refY={7}
          className="react-flow__arrowhead"
        >
          <path
            fill="none"
            stroke="#0000FF"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M1 1l6.27 5.5L1 12"
          />
        </marker>

        <marker
          id="arrow-marker-gray"
          viewBox="0 0 12 22"
          markerHeight={22}
          markerWidth={12}
          refX={4}
          refY={7}
          className="react-flow__arrowhead"
        >
          <path
            fill="none"
            stroke="#D7DDE6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M1 1l6.27 5.5L1 12"
          />
        </marker>
      </defs>
    </svg>
  )
}
