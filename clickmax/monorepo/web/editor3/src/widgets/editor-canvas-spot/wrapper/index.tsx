import type { CanvasSpot } from 'grapesjs'

interface EditorCanvasSpotWrapperProps extends React.HTMLProps<HTMLDivElement> {
  spot: CanvasSpot
  spotStyles?: React.CSSProperties
  innerStyles?: React.CSSProperties
}

export function EditorCanvasSpotWrapper({
  spot,
  spotStyles,
  style,
  children,
  innerStyles,
  ...rest
}: EditorCanvasSpotWrapperProps) {
  const styles = {
    ...(spotStyles || spot.getStyle()),
    ...style,
  } as React.CSSProperties

  return (
    <div {...rest} style={styles}>
      <div style={{ pointerEvents: 'all', ...innerStyles }}>{children}</div>
    </div>
  )
}
