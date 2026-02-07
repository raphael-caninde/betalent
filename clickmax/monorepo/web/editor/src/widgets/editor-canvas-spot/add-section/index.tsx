import { useEditor } from '@grapesjs/react'
import type { CanvasSpot } from 'grapesjs'
import { cn } from '@/shared/lib/classnames'
import { PlusCircle } from '@/shared/ui/icons'
import { EditorCanvasSpotWrapper } from '../wrapper'

interface EditorCanvasSpotFooterProps {
  spot: CanvasSpot
}

export function EditorCanvasSpotAddSection({ spot }: EditorCanvasSpotFooterProps) {
  const editor = useEditor()

  const handleAddNewSection = () => {
    const newIndex = (spot.component?.index() || 0) + 1

    const newSection = spot.component
      ?.parent()
      ?.append(editor.Blocks.get('section').getContent()!, { at: newIndex })

    editor.select(newSection)

    editor.Canvas.scrollTo(editor.getSelected(), {
      force: true,
      behavior: 'smooth',
    })
  }

  return (
    <EditorCanvasSpotWrapper spot={spot} style={{ pointerEvents: 'none', translate: undefined }}>
      <div
        style={{
          transformOrigin: 'top center',
          translate: '-50% 100%',
        }}
        className={cn(
          'absolute bottom-[54px] left-1/2 py-[9px]',
          editor.Canvas.getCanvasView()?.clsUnscale || '',
        )}
      >
        <button
          onClick={handleAddNewSection}
          className={cn(
            'flex cursor-pointer items-center gap-2 rounded bg-primary-500 px-4 py-2 font-bold text-sm text-white leading-[19px]',
          )}
        >
          <PlusCircle className="stroke-white" />
          Adicionar seção abaixo
        </button>
      </div>
    </EditorCanvasSpotWrapper>
  )
}
