import type { XYPosition } from 'reactflow'

export function getHandleDisposition(handle: string) {
  if (handle === 'true') return -25

  if (handle === 'false') return 150

  return 0
}

export function newNodePosition(
  pos: Partial<XYPosition> | undefined,
  isAutoPosition: boolean,
  handle?: string,
) {
  if (!pos || typeof pos.x !== 'number' || typeof pos.y !== 'number') {
    return { x: 0, y: 0 }
  }

  const { x, y } = pos
  return !handle
    ? { x: isAutoPosition ? x + 250 : x, y }
    : { x: isAutoPosition ? x + 250 : x, y: y + getHandleDisposition(handle) }
}
