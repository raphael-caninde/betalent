import { useEditor } from '@grapesjs/react'
import { mdiMenuDown } from '@mdi/js'
import Icon from '@mdi/react'
import type { Component } from 'grapesjs'
import { useEffect, useMemo, useRef, useState } from 'react'
import { selectVisibility } from '@/entities/editor/lib/editor-helpers'
import {
  type EditorEventListener,
  useListenEditorEvent,
} from '@/entities/editor/lib/use-listen-editor-event'
import { getCurrentVisibility, Visibility } from '@/entities/editor/lib/visibility'
import { cn } from '@/shared/lib/classnames'
import { Desktop, DragIndicator, Mobile } from '@/shared/ui/icons'

interface LayerItemProps {
  component: Component
  level: number
  draggedComponent: Component | undefined
  dragParent: Component | undefined
}

export function LayerItem({ component, dragParent, draggedComponent, ...props }: LayerItemProps) {
  const classes = component.getClasses() as Array<string>
  const [currentVisibility, setCurrentVisibility] = useState(getCurrentVisibility(classes))

  const editor = useEditor()
  const { Layers } = editor
  const [layerData, setLayerData] = useState(Layers.getLayerData(component))
  const { components, name, open } = layerData
  const level = props.level + 1
  const componentsId = components.map((currentComponent) => currentComponent.getId())
  const componentsHash = componentsId.join('-')
  const isDragging = draggedComponent === component
  const selectedComponent = editor.getSelected()

  const layerRef = useRef<HTMLDivElement>(null)

  const toRender = useMemo(() => {
    return components.map((cmp) => (
      <LayerItem
        key={cmp.getId()}
        component={cmp}
        level={level}
        dragParent={dragParent}
        draggedComponent={draggedComponent}
      />
    ))
  }, [componentsHash, dragParent, draggedComponent])

  function handleHover(hovered: boolean) {
    if (draggedComponent && hovered) return

    editor.Layers.setLayerData(component, { hovered })
    // editor.Canvas.scrollTo(component, { force: true, behavior: 'smooth' })
  }

  const listeners = useMemo<Array<EditorEventListener>>(() => {
    const event = Layers.events.component

    return [
      {
        event: 'update',
        callback() {
          setCurrentVisibility(getCurrentVisibility(component.getClasses()))
        },
      },
      {
        event,
        callback(model: Component) {
          if (model !== component) return

          setLayerData(Layers.getLayerData(model))
        },
      },
    ]
  }, [])

  useListenEditorEvent(listeners)

  useEffect(() => {
    if (level === 0) {
      setLayerData(Layers.getLayerData(component))
    }

    if (component.is('wrapper')) {
      Layers.setLayerData(component, { open: true })
    }

    if (layerRef.current) {
      // @ts-expect-error
      layerRef.current.__cmp = component
    }
  }, [component])

  const alwaysVisible = currentVisibility === Visibility.visible
  const visibleOnlyMobile = currentVisibility === Visibility['visible-only-mobile-portrait']
  const visibleOnlyDesktop = currentVisibility === Visibility['visible-only-desktop']

  const desktopIsVisible = alwaysVisible || visibleOnlyDesktop
  const mobileIsVisible = alwaysVisible || visibleOnlyMobile

  return (
    <div className={cn('flex w-full flex-col gap-1', { 'opacity-50': isDragging })}>
      <div
        className={cn(
          'group flex w-full rounded-lg border border-transparent py-3 pr-3 hover:bg-gray-100',
          {
            'border-primary-600 bg-gray-100': selectedComponent?.getId() === component?.getId(),
          },
        )}
        onMouseEnter={() => handleHover(true)}
        onMouseLeave={() => handleHover(false)}
        onClick={(event) => {
          if (draggedComponent) return

          event.stopPropagation()
          Layers.setLayerData(component, { selected: true }, { event })
        }}
        ref={layerRef}
        data-layer-item
      >
        <div
          className="flex w-full items-center justify-between"
          style={{ marginLeft: `${6 * level}px` }}
        >
          <p className="flex items-center font-semibold text-black-base text-sm">
            {components.length > 0 && (
              <button
                onClick={(event) => {
                  event.stopPropagation()
                  Layers.setLayerData(component, { open: !open })
                }}
              >
                <Icon
                  path={mdiMenuDown}
                  size="20px"
                  rotate={open ? 0 : -90}
                  className="cursor-pointer"
                />
              </button>
            )}

            <DragIndicator
              width={20}
              height={20}
              className="cursor-grab opacity-0 transition-opacity group-hover:opacity-100"
            />
            {name}
          </p>

          {component.attributes.type !== 'wrapper' && (
            <div className="flex gap-3">
              <Desktop
                className={cn('cursor-pointer stroke-primary-600', {
                  'opacity-50': !desktopIsVisible,
                })}
                onClick={(event) => {
                  event.stopPropagation()
                  component.removeClass(currentVisibility)

                  if (desktopIsVisible) {
                    selectVisibility({
                      component,
                      visibility: Visibility['visible-only-mobile-portrait'],
                      resize: false,
                    })
                  }
                }}
              />
              <Mobile
                onClick={(event) => {
                  event.stopPropagation()
                  component.removeClass(currentVisibility)

                  if (mobileIsVisible) {
                    selectVisibility({
                      component,
                      visibility: Visibility['visible-only-desktop'],
                      resize: false,
                    })
                  }
                }}
                className={cn('cursor-pointer stroke-primary-600', {
                  'opacity-50': !mobileIsVisible,
                })}
              />
            </div>
          )}
        </div>
      </div>

      {open && components.length > 0 && toRender}
    </div>
  )
}
