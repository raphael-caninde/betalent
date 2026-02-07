import { useEffect, useRef, useState } from 'react'
import type { ActionRTE } from '@/entities/editor/model/rte-provider'
import { cn } from '@/shared/lib/classnames'
import { Tooltip } from '@/shared/ui/tooltip'
import { EditorRteColorPicker } from '../color-picker'

interface EditorRteActionProps {
  action: ActionRTE
  parentRef: React.RefObject<HTMLUListElement>
}

export function EditorRteAction({
  action: { attributes, icon, run, state, id },
  parentRef,
}: EditorRteActionProps) {
  const [actionValue, setActionValue] = useState(attributes.value)
  const [colorsVisible, setColorsVisible] = useState(false)
  const isColorType = attributes.type === 'color'

  const lisItemRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    const parentElement = parentRef.current
    const listItemElement = lisItemRef.current

    function eventHandler(event: MouseEvent) {
      const target = event.target as HTMLElement

      const isTarget = listItemElement?.contains(target)

      if (!isTarget) {
        setColorsVisible(false)
      }
    }

    parentElement?.addEventListener('click', eventHandler)

    return () => {
      parentElement?.removeEventListener('click', eventHandler)
    }
  }, [parentRef])

  useEffect(() => {
    setActionValue(attributes.value)
  }, [attributes.value])

  return (
    <li className="relative w-4" ref={lisItemRef}>
      <Tooltip message={attributes.title!}>
        <button
          disabled={state === -1}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Button content is safe
          dangerouslySetInnerHTML={{ __html: icon }}
          onClick={() => {
            if (isColorType) {
              setColorsVisible((current) => !current)

              return
            }

            run()
          }}
          className={cn(
            'h-full w-full text-gray-300 disabled:cursor-not-allowed disabled:opacity-50',
            { 'text-primary-300': state === 1 },
          )}
        />
      </Tooltip>

      {isColorType && colorsVisible && (
        <div className="absolute">
          <EditorRteColorPicker
            color={actionValue}
            onChange={(color) => {
              setActionValue(color)
              run(color)
            }}
            clearFull={id === 'forecolor'}
          />
        </div>
      )}
    </li>
  )
}
