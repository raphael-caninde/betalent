import { useEditor } from '@grapesjs/react'
import { useMemo, useState } from 'react'

import type { PortalContainerResult } from '@/shared/lib/portal-container'
import { getPortalContainer } from '@/shared/lib/portal-container'
import { type EditorEventListener, useListenEditorEvent } from '../lib/use-listen-editor-event'

interface EventProps {
  enabled: boolean
  container: HTMLElement
}

export interface ActionRTE {
  id: string
  icon: string
  state: number
  run: (value?: string) => void
  attributes: {
    title?: string
    type?: 'color'
    value?: string
  }
}

interface RtePropsResult {
  enabled: boolean
  actions: ActionRTE[]
  Container: PortalContainerResult
}

interface EditorRteProviderProps {
  children: (props: Omit<RtePropsResult, 'Container'>) => React.ReactElement
}

export function EditorRteProvider({ children }: EditorRteProviderProps) {
  const editor = useEditor()
  const [propState, setPropState] = useState<RtePropsResult>({
    enabled: false,
    actions: [],
    Container: () => null,
  })

  const listeners = useMemo<Array<EditorEventListener>>(() => {
    const rte = editor.RichTextEditor
    const event = rte.events.custom

    const rteEventHandler = (props: EventProps) => {
      const actions = rte.getAll().map((action) => ({
        id: action.name,
        icon: action.icon as string,
        run: (value?: string) =>
          rte.run({ ...action, attributes: { ...action.attributes, value } }),
        state: action.currentState as number,
        attributes: action.attributes || {},
      })) as Array<ActionRTE>

      setPropState({
        enabled: props.enabled,
        Container: getPortalContainer(props.container),
        actions: props.enabled ? actions : [],
      })
    }

    return [{ event, callback: rteEventHandler }]
  }, [editor])

  useListenEditorEvent(listeners)

  const { Container } = propState

  return Container ? <Container>{children(propState)}</Container> : null
}
