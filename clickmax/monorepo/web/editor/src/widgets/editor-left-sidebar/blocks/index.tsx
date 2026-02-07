import { BlocksProvider, useEditor } from '@grapesjs/react'
import { useEffect, useMemo, useState } from 'react'

import { addSectionBlocks } from '@/entities/block-templates/model/base-sections-blocks'
import { useBlockTemplatesContext } from '@/entities/block-templates/model/context'
import { getLeftEditorTabListHeight } from '@/entities/editor/lib/editor-helpers'
import type { EditorEventListener } from '@/entities/editor/lib/use-listen-editor-event'
import { useListenEditorEvent } from '@/entities/editor/lib/use-listen-editor-event'

import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { ElementManager } from '@/entities/editor/ui/element-manager'
import { TemplateManager } from '@/entities/editor/ui/template-manager'
import { UserComponentManager } from '@/entities/editor/ui/user-component-manager'
import { UserComponentStore } from '@/entities/user/lib/user-component-store'
import { toast } from '@/shared/lib/toast'
import { Delete } from '@/shared/ui/icons'
import * as Tabs from '@/shared/ui/tabs'

const tabs = [
  { value: 'elements', label: 'Elementos' },
  { value: 'templates', label: 'Seções prontas' },
  // { value: 'user-components', label: 'Meus componentes' },
]

export function EditorBlocks() {
  const [selectedTab, setSelectedTab] = useState('elements')
  const { actions: uiActions } = useUiContext()
  const { actions: blockTemplatesActions } = useBlockTemplatesContext()

  const editor = useEditor()
  const [selectedComponent, setSelectedComponent] = useState(editor.getSelected())
  const [tabListHeight, setTabListHeight] = useState(getLeftEditorTabListHeight())

  function handleSelect(param: string | { css: string; model: Record<string, string> }): void {
    const componentToAddChild = selectedComponent || editor.getWrapper()

    if (!componentToAddChild) {
      toast({
        type: 'error',
        title: 'Oops!',
        description:
          'Um elemento no canvas precisa estar selecionado para que o item seja adicionado',
        options: { duration: 5000 },
      })

      return
    }

    const parent = componentToAddChild.parent()

    const blockContent =
      typeof param === 'string'
        ? editor.Blocks.get(param).getContent()!
        : [param.model, `<style>${param.css}</style>`]

    const selectedElement = componentToAddChild.getEl()

    if (!selectedElement) return

    const elementToCheckIfIsVoid = document.createElement(selectedElement.tagName)

    const isVoidElement =
      componentToAddChild.get('void') || componentToAddChild.get('appendable') === false
    elementToCheckIfIsVoid.outerHTML.indexOf('></') === -1

    if (isVoidElement) {
      parent?.append(blockContent)
    } else {
      componentToAddChild?.append(blockContent)
    }

    uiActions.setShowRightMenu(false)
    uiActions.setLeftMenuMode(null)
  }

  function handleClose() {
    uiActions.setLeftMenuMode(null)
  }

  useEffect(() => {
    setTabListHeight(getLeftEditorTabListHeight())
  }, [])

  const listeners = useMemo<Array<EditorEventListener>>(() => {
    return [
      { event: 'component:selected', callback: setSelectedComponent },
      {
        event: 'component:deselected',
        callback: () => setSelectedComponent(undefined),
      },
    ]
  }, [])

  useListenEditorEvent(listeners)

  useEffect(() => {
    const handleGetList = async () => {
      const { data, isSuccess } = await blockTemplatesActions.listBlockTemplates({
        page: 1,
        perPage: 1000,
      })

      if (isSuccess && data) {
        addSectionBlocks(editor.BlockManager, data)
      }
    }

    void handleGetList()
  }, [])

  useEffect(() => {
    uiActions.setIsTemplateBlocksVisible(true)
  }, [uiActions])

  return (
    <Tabs.Root value={selectedTab} onValueChange={setSelectedTab}>
      <Tabs.List
        selectedValue={selectedTab}
        id="cm-left-sidebar-tablist"
        borderId="blocks"
        className="p-0 px-2"
      >
        {tabs.map(({ label, value }, index) => (
          <Tabs.Trigger key={value} value={value} active={value === selectedTab} index={index}>
            {label}
          </Tabs.Trigger>
        ))}

        <button className="ml-auto" onClick={handleClose}>
          <Delete className="stroke-black-base" />
        </button>
      </Tabs.List>

      <div className="px-5">
        <Tabs.Content value="elements">
          <BlocksProvider>
            {(props) => (
              <ElementManager {...props} onSelect={handleSelect} tabListHeight={tabListHeight} />
            )}
          </BlocksProvider>
        </Tabs.Content>
        <Tabs.Content value="templates">
          <BlocksProvider>
            {(props) => (
              <TemplateManager {...props} onSelect={handleSelect} tabListHeight={tabListHeight} />
            )}
          </BlocksProvider>
        </Tabs.Content>
        <Tabs.Content value="user-components">
          <UserComponentManager
            onSelect={handleSelect}
            blocks={UserComponentStore.getAll()}
            tabListHeight={tabListHeight}
          />
        </Tabs.Content>
      </div>
    </Tabs.Root>
  )
}
