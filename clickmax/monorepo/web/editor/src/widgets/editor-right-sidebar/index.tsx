import { useEditor } from '@grapesjs/react'
import { useCallback, useEffect, useMemo } from 'react'
import type { EditorEventListener } from '@/entities/editor/lib/use-listen-editor-event'
import { useListenEditorEvent } from '@/entities/editor/lib/use-listen-editor-event'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { EditComponentCode } from '@/features/editor/edit-component-code'
import { EditPageCode } from '@/features/editor/edit-page-code'
import { SaveComponent } from '@/features/editor/save-component'
import { cn } from '@/shared/lib/classnames'
import { SettingsDrawer } from './settings-drawer'

export function EditorRightSidebar() {
  const { snapshot, actions } = useUiContext()
  const editor = useEditor()

  const mode = snapshot.rightMenuMode
  const visible = snapshot.showRightMenu
  const floatingMenu = snapshot.drawerFloating

  const handleDeselect = useCallback(() => {
    actions.setShowRightMenu(false)
  }, [actions])

  const listeners = useMemo<Array<EditorEventListener>>(() => {
    return [
      {
        event: 'component:selected',
        callback: (_, config: { event?: Event }) => {
          if (config.event) {
            handleDeselect()
          }
        },
      },
    ]
  }, [handleDeselect])

  useListenEditorEvent(listeners)

  useEffect(() => {
    editor.Canvas.setZoom(editor.Canvas.getZoom() - 1)
    editor.Canvas.setZoom(editor.Canvas.getZoom() + 1)
    if (!visible) return

    actions.setLeftMenuMode(null)

    function handleKeyDownEvent(event: KeyboardEvent) {
      if (event.code !== 'Escape') {
        return
      }

      handleDeselect()
    }

    window.addEventListener('keydown', handleKeyDownEvent)

    return () => window.removeEventListener('keydown', handleKeyDownEvent)
  }, [handleDeselect, visible, actions])

  return (
    <>
      <aside
        aria-hidden={!visible}
        className={cn(
          'sticky top-[60px] right-0 z-50 h-full min-w-[473px] max-w-[473px] overflow-hidden border border-gray-200 bg-gray-base transition-transform duration-300',
          !visible ? 'hidden' : 'block',
          { fixed: floatingMenu },
        )}
        style={{
          boxShadow: !visible ? undefined : '0px 25px 50px -12px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div className={cn(mode === 'settings' ? '' : 'hidden', 'h-full')}>
          <SettingsDrawer />
        </div>
      </aside>

      <EditComponentCode id="edit-component-code" />
      <EditPageCode id="edit-page-code" />
      <SaveComponent id="save-component" />
    </>
  )
}
