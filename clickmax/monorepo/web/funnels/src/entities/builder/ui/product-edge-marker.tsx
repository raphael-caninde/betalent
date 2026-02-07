import {
  builderColors,
  builderConditionalColors,
  conditionalMarkers,
  productMarkers,
} from '../lib/builder-constants.js'

interface ProductEdgeMarkerProps {
  type: keyof typeof builderColors
}

export function ProductEdgeMarker({ type }: ProductEdgeMarkerProps) {
  return (
    <marker
      className="react-flow__arrowhead"
      id={productMarkers[type]}
      markerWidth="12.5"
      markerHeight="20"
      viewBox="-10 -10 20 20"
      markerUnits="strokeWidth"
      orient="auto-start-reverse"
      refX="0"
      refY="0"
    >
      <polyline
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        points="-5,-4 0,0 -5,4"
        style={{
          stroke: builderColors[type],
          strokeWidth: 2,
        }}
      />
    </marker>
  )
}

export function ConditionalEdgeMarker({ type }: ProductEdgeMarkerProps) {
  return (
    <marker
      className="react-flow__arrowhead"
      id={conditionalMarkers[type]}
      markerWidth="6"
      markerHeight="8"
      viewBox="0 0 8 8"
      refX="8" // Centraliza corretamente
      refY="4"
      orient="auto-start-reverse"
    >
      <path
        d="M0 1.03139C0 0.265662 0.806099 -0.232369 1.49122 0.110076L7.43041 3.07868C8.18987 3.45829 8.18986 4.54171 7.4304 4.92132L1.49122 7.88992C0.806098 8.23237 0 7.73434 0 6.96861V1.03139Z"
        fill={builderConditionalColors[type]}
      />
    </marker>
  )
}

export function ProductEdgeMarkerStart({ type }: ProductEdgeMarkerProps) {
  return (
    <marker
      className="react-flow__arrowhead"
      id={`${productMarkers[type]}-start`}
      markerWidth="8"
      markerHeight="8"
      markerUnits="strokeWidth"
      orient="auto-start-reverse"
      refX="9"
      refY="4"
    >
      <circle cx="4.5" cy="4" r="4" fill="#989EA4" />
    </marker>
  )
}
