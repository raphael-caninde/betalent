import { useCallback, useEffect, useMemo } from 'react'
import type { EditorEventListener } from '@/entities/editor/lib/use-listen-editor-event'
import { useListenEditorEvent } from '@/entities/editor/lib/use-listen-editor-event'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { cn } from '@/shared/lib/classnames'
import { SettingsDrawerCheckout } from './settings-drawer-checkout'

export function EditorRightCheckout() {
  const { snapshot, actions } = useUiContext()

  const mode = snapshot.rightMenuMode
  const visible = snapshot.showRightCheckoutMenu
  const floatingMenu = snapshot.drawerFloating

  const handleDeselect = useCallback(() => {
    actions.setShowRightCheckoutMenu(false)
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
    <aside
      aria-hidden={!visible}
      className={cn(
        'sticky top-0 right-0 z-50 h-full min-w-[473px] overflow-hidden border border-gray-200 bg-gray-base transition-all duration-500',
        !visible ? 'hidden' : 'block',
        { fixed: floatingMenu },
      )}
      style={{
        boxShadow: !visible ? undefined : '0px 25px 50px -12px rgba(0, 0, 0, 0.25)',
      }}
    >
      <div
        className={cn(['settings', 'settings-summary'].includes(mode) ? '' : 'hidden', 'h-full')}
      >
        <SettingsDrawerCheckout />
      </div>
    </aside>
  )
}
