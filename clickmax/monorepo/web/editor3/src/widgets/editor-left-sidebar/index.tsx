import NiceModal from '@ebay/nice-modal-react'
import { LayersProvider, useEditor } from '@grapesjs/react'
import { useEffect } from 'react'
import { tv } from 'tailwind-variants'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { cn } from '@/shared/lib/classnames'
import { Code, Layers, Pages, PlusCircle } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'
import { EditorBlocks } from './blocks'
import { EditorLayers } from './layers'
import { EditorPages } from './pages'

const tabButton = tv({
  base: 'rounded-2xl p-3 transition-colors hover:bg-primary-100 [&_svg]:stroke-gray-900 [&_svg]:transition-colors',
  variants: {
    active: {
      true: 'bg-primary-600 hover:bg-primary-600 [&_svg]:stroke-white',
    },
  },
})

const tabs = [
  {
    tooltip: 'Adicionar componente',
    icon: <PlusCircle />,
    id: 'blocks',
  },
  {
    tooltip: 'Páginas',
    icon: <Pages />,
    id: 'pages',
  },
  {
    tooltip: 'Layers',
    icon: <Layers />,
    id: 'layers',
  },
]

export function EditorLeftSidebar() {
  const { actions: uiActions, snapshot: uiSnapshot } = useUiContext()
  const editor = useEditor()

  const leftMenuMode = uiSnapshot.leftMenuMode
  const floatingMenu = uiSnapshot.drawerFloating
  const isTemplateBlocksVisible = uiSnapshot.isTemplateBlocksVisible

  function handleTab(id: string | null) {
    uiActions.setLeftMenuMode((leftMenuMode === id ? null : id) as typeof leftMenuMode)
  }

  useEffect(() => {
    if (leftMenuMode !== 'blocks') {
      uiActions.setIsTemplateBlocksVisible(false)
    }
  }, [leftMenuMode, uiActions])

  useEffect(() => {
    if (leftMenuMode) {
      uiActions.setShowRightMenu(false)
      editor.Canvas.setZoom(editor.Canvas.getZoom() - 1)
      editor.Canvas.setZoom(editor.Canvas.getZoom() + 1)
    } else {
      editor.Canvas.setZoom(editor.Canvas.getZoom() - 1)
      editor.Canvas.setZoom(editor.Canvas.getZoom() + 1)
    }
  }, [uiActions, leftMenuMode, editor.Canvas])

  return (
    <aside
      className={cn('relative bg-white', {
        flex: !floatingMenu,
      })}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex h-full w-20 flex-col items-center justify-between gap-6 border-gray-200 border-r px-4 pt-8 pb-6">
        <ul className="flex flex-col gap-2">
          {tabs.map(({ icon, id, tooltip }) => (
            <li key={id}>
              <Tooltip message={tooltip} side="right">
                <button
                  className={tabButton({ active: id === leftMenuMode })}
                  onClick={() => handleTab(id)}
                >
                  {icon}
                </button>
              </Tooltip>
            </li>
          ))}
        </ul>
        <button
          onClick={() => {
            void NiceModal.show('edit-page-code')
          }}
          className={cn(tabButton(), 'relative bottom-[50px]')}
        >
          <Code className="stroke-current" />
        </button>
      </div>

      {leftMenuMode && (
        <div
          className={cn(
            'sticky top-0 left-[80px] z-50 h-full w-[354px] border-gray-200 border-r bg-white',
            {
              absolute: floatingMenu,
              'w-[500px] md:w-[900px]': isTemplateBlocksVisible,
            },
          )}
        >
          {leftMenuMode === 'layers' && (
            <LayersProvider>{(props) => <EditorLayers {...props} />}</LayersProvider>
          )}
          {leftMenuMode === 'blocks' && <EditorBlocks />}
          {leftMenuMode === 'pages' && <EditorPages />}
        </div>
      )}
    </aside>
  )
}
