import { useEditor } from '@grapesjs/react'
import { tv } from 'tailwind-variants'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { cn } from '@/shared/lib/classnames'
import { Outline, ZoomIn, ZoomOut } from '@/shared/ui/icons'

const actionsStyles = tv({
  base: 'flex h-[20px] min-h-[20px] w-[20px] min-w-[20px] items-center justify-center self-center rounded align-middle text-black-base transition-colors  hover:text-primary-600 disabled:pointer-events-none disabled:opacity-50 [&_svg]:h-5 [&_svg]:w-5',
  variants: {
    active: {
      true: 'bg-gray-200 text-primary-600',
    },
  },
})

export function EditorCanvasControls() {
  const editor = useEditor()
  const canvas = editor.Canvas
  const Commands = editor.Commands

  const { snapshot: uiSnapshot, actions: uiActions } = useUiContext()

  const leftMenuMode = uiSnapshot.leftMenuMode

  const zoomBase = 5

  const isInfiniteCanvas = localStorage.getItem('clickmax-editor-canvas-type') === 'infinite'

  function incrementZoom(value: number) {
    canvas.setZoom(canvas.getZoom() + value)
  }

  function handleChangeCanvasType() {
    localStorage.setItem('clickmax-editor-canvas-type', isInfiniteCanvas ? 'default' : 'infinite')
    window.top?.postMessage('cm-editor/reload', '*')
  }

  function toggleCommand(command: string) {
    Commands.isActive(command) ? Commands.stop(command) : Commands.run(command)
  }

  return (
    <div
      className={cn(
        'absolute bottom-5 left-24 z-10 flex gap-3 rounded-[32px] border border-gray-200 bg-white px-4 py-[10px]',
        { 'left-[440px]': leftMenuMode },
      )}
    >
      <button
        onClick={() => toggleCommand('core:component-outline')}
        className={actionsStyles({
          active: Commands.isActive('core:component-outline'),
        })}
      >
        <Outline className="stroke-[#494B4F]" />
      </button>

      <div className="border-gray-400 border-r" />
      <button
        className=""
        onClick={() => {
          incrementZoom(zoomBase)
        }}
      >
        <ZoomIn className="h-5 w-5 stroke-[#494B4F]" />
      </button>
      <button
        onClick={() => {
          incrementZoom(-zoomBase)
        }}
      >
        <ZoomOut className="h-5 w-5 stroke-[#494B4F]" />
      </button>

      <button
        className="font-manrope font-semibold text-[#494B4F] text-[11px] leading-4"
        onClick={() => {
          canvas.setZoom(100)
          canvas.setCoords(0, 0)
        }}
      >
        Redefinir
      </button>

      <div className="border-gray-400 border-r" />

      <button
        className="font-manrope font-semibold text-[#494B4F] text-[11px] leading-4"
        onClick={() => {
          uiActions.setDrawerFloating(!uiSnapshot.drawerFloating)
        }}
      >
        {uiSnapshot.drawerFloating ? 'Menu flutuante' : 'Menu fixo'}
      </button>

      <div className="border-gray-400 border-r" />

      <button
        className="font-manrope font-semibold text-[#494B4F] text-[11px] leading-4"
        onClick={handleChangeCanvasType}
      >
        {isInfiniteCanvas ? 'Canva Infinito' : 'Canva Padrão'}
      </button>
    </div>
  )
}
