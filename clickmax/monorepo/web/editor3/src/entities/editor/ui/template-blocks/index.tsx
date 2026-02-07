import type { Block } from 'grapesjs'
import { cn } from '@/shared/lib/classnames'
import { Tooltip } from '@/shared/ui/tooltip'

interface TemplateBlockProps {
  blocks: Block[]
  onSelect: (blockId: string) => void
  category: string
}

export function TemplateBlocks({ category, blocks, onSelect }: TemplateBlockProps) {
  return (
    <>
      <h4 className="font-semibold text-primary-800 text-xl">{category}</h4>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {blocks.map((block) => (
          <li
            key={block.getId()}
            className={cn(
              'cursor-pointer scroll-m-8 rounded-2xl border border-gray-300 bg-white',
              `category-${category}`,
            )}
          >
            <Tooltip message={block.getLabel()} delayDuration={0}>
              <button className="w-full" onClick={() => onSelect(block.getId())}>
                <img
                  src={block.getMedia()! || ''}
                  className="flex h-[160px] w-full items-center justify-center rounded-2xl border-none object-cover object-top"
                  draggable={false}
                />
              </button>
            </Tooltip>
          </li>
        ))}
      </ul>
    </>
  )
}
