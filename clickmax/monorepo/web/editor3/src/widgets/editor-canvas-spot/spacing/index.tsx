import { useEditor } from '@grapesjs/react'
import type { CanvasSpot } from 'grapesjs'
import { EditorCanvasSpotWrapper } from '../wrapper'

export function EditorCanvasSpacingSpot({ spot }: { spot: CanvasSpot }) {
  const editor = useEditor()
  const { el, component } = spot
  const isSelected = editor.getSelectedAll().includes(component!)

  if ((spot.type === 'spacing' && isSelected) || !el) {
    return null
  }

  const elStyle = window.getComputedStyle(el)

  const marginLeft = elStyle.marginLeft
  const marginRight = elStyle.marginRight

  const offsetX = Number.parseFloat(marginLeft) + Number.parseFloat(marginRight)
  const offsetY = Number.parseFloat(elStyle.marginTop) + Number.parseFloat(elStyle.marginBottom)

  const offsetBase = 4

  const paddingStyles: React.CSSProperties = {
    borderTopWidth: `${Number.parseFloat(elStyle.paddingTop) - offsetBase / 2}px`,
    borderRightWidth: `${Number.parseFloat(elStyle.paddingRight) - offsetBase / 2}px`,
    borderBottomWidth: `${Number.parseFloat(elStyle.paddingBottom) - offsetBase / 2}px`,
    borderLeftWidth: `${Number.parseFloat(elStyle.paddingLeft) - offsetBase / 2}px`,
    height: `calc(100% - ${offsetBase}px)`,
    width: `calc(100% - ${offsetBase}px)`,
  }

  const marginStyles: React.CSSProperties = {
    borderTopWidth: elStyle.marginTop,
    borderRightWidth: elStyle.marginRight,
    borderBottomWidth: elStyle.marginBottom,
    borderLeftWidth: elStyle.marginLeft,
    pointerEvents: 'none',
    width: `calc(100% + ${offsetX}px)`,
    height: `calc(100% + ${offsetY}px)`,
    position: 'absolute',
    left: `-${elStyle.marginLeft}`,
    top: `-${elStyle.marginTop}`,
  }

  return (
    <>
      <EditorCanvasSpotWrapper
        spot={spot}
        innerStyles={{
          pointerEvents: 'none',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div className="padding-spot" style={paddingStyles} />
      </EditorCanvasSpotWrapper>
      <EditorCanvasSpotWrapper spot={spot}>
        <div className="margin-spot" style={marginStyles} />
      </EditorCanvasSpotWrapper>
    </>
  )
}
