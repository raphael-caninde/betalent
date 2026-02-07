import * as Popover from '@radix-ui/react-popover'
import { useDebounce } from '@uidotdev/usehooks'
import { useMemo, useState } from 'react'
import { FixedSizeGrid as Grid } from 'react-window'
import { cn } from '@/shared/lib/classnames'
import { searchIntoString } from '@/shared/lib/search'
import { Tooltip } from '@/shared/ui/tooltip'
import { useIconsContext } from '../../model/context'
import type { Icon } from '../../model/types'

function groupIconArray(list: Array<Icon>) {
  const baseLength = list.length
  const length = (() => {
    if (baseLength === 0) return 0

    return baseLength > 1 ? baseLength / 4 : 1
  })()

  return Array.from({ length }, () => list.splice(0, 4))
}

const GUTTER_SIZE = 8
const COLUMN_WIDTH = 42
const ROW_HEIGHT = 42

interface IconsSelectorProps {
  selectedValue: string
  onSelect: (icon: Icon) => void
}

export function IconsSelector({ selectedValue, onSelect }: IconsSelectorProps) {
  const { snapshot: iconsSnapshot } = useIconsContext()
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const searchDebounced = useDebounce(search, 300)

  const selected = iconsSnapshot.icons.find(({ name }) => name === selectedValue) || {
    name: '',
    content: '',
  }

  const filteredIcons = useMemo(() => {
    return groupIconArray(
      iconsSnapshot.icons.filter(({ name }) => searchIntoString(searchDebounced, name)),
    )
  }, [iconsSnapshot.icons, searchDebounced])

  function replacePrefix(name: string) {
    return name.replace('fa-', '')
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button className="flex w-full">
          <div className="h-full min-h-[42px] w-full rounded-l-2xl border border-gray-200 border-r-0 bg-white px-4 py-3 text-left font-semibold text-gray-500 text-xs">
            {replacePrefix(selected.name)}
          </div>

          <div className="h-full min-h-[42px] rounded-r-2xl border border-gray-200 bg-gray-100 px-4 py-2">
            {/** biome-ignore lint/security/noDangerouslySetInnerHtml: Safe content */}
            <div dangerouslySetInnerHTML={{ __html: selected.content }} className="h-6 w-6" />
          </div>
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className={cn(
            '-top-20 fixed left-[-540px] z-50 w-[223px] rounded-2xl border border-gray-200 bg-white',
            'will-change-[transform,opacity] data-[state=open]:data-[side=bottom]:animate-slideUpAndFade data-[state=open]:data-[side=left]:animate-slideRightAndFade data-[state=open]:data-[side=right]:animate-slideLeftAndFade data-[state=open]:data-[side=top]:animate-slideDownAndFade',
          )}
          sideOffset={5}
        >
          <input
            type="text"
            placeholder="Pesquisar"
            className="cm-text-default w-full rounded-t-2xl border-gray-100 border-b px-4 py-2.5 font-bold font-manrope text-black-base outline-none placeholder:text-gray-400"
            onChange={(event) => setSearch(event.target.value)}
          />

          <Grid
            columnCount={4}
            rowCount={filteredIcons.length}
            columnWidth={COLUMN_WIDTH + GUTTER_SIZE}
            height={158}
            rowHeight={ROW_HEIGHT + GUTTER_SIZE}
            width={223}
            style={{ paddingBottom: '8px' }}
          >
            {({ columnIndex, rowIndex, style }) => {
              const row = filteredIcons[rowIndex]

              if (!row) return null

              const icon = row[columnIndex]

              if (!icon) return null

              return (
                <Tooltip message={replacePrefix(icon.name)}>
                  <button
                    onClick={() => {
                      onSelect(icon)
                      setOpen(false)
                    }}
                    className={cn(
                      'flex cursor-pointer items-center justify-center rounded-lg border border-gray-200 p-2',
                      {
                        'border-primary-600 bg-gray-100': icon.name === selected.name,
                      },
                    )}
                    // biome-ignore lint/security/noDangerouslySetInnerHtml: Button content is safe
                    dangerouslySetInnerHTML={{
                      __html: icon.content,
                    }}
                    style={{
                      ...style,
                      left: (style.left as number) + GUTTER_SIZE,
                      top: (style.top as number) + GUTTER_SIZE,
                      width: (style.width as number) - GUTTER_SIZE,
                      height: (style.height as number) - GUTTER_SIZE,
                    }}
                  />
                </Tooltip>
              )
            }}
          </Grid>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
