import { tv } from 'tailwind-variants'
import { FolderBlank, FolderOpen, Settings } from '@/shared/ui/icons'

const folder = tv({
  base: 'flex w-full items-center gap-2 px-3 py-2 text-xs font-extrabold text-gray-900 truncate [&_svg]:stroke-gray-900 [&_svg]:min-w-5',
  variants: {
    active: {
      true: 'text-primary-600 [&_svg]:stroke-primary-600',
    },
  },
})

const folderName = tv({
  base: 'text-xs font-extrabold text-gray-900 truncate',
  variants: {
    active: {
      true: 'text-primary-600',
    },
  },
})

interface FolderItemProps {
  id: string
  name: string
  active: boolean
  onClick: () => void
  onSettingsClick?: () => void
}

export function FolderItem({ id, name, active, onClick, onSettingsClick }: FolderItemProps) {
  return (
    <li>
      <button className={folder({ active })} onClick={onClick}>
        {active ? <FolderOpen /> : <FolderBlank />}
        <p className={folderName({ active })}>{name}</p>
        {id !== 'default' && onSettingsClick && (
          <Settings
            width={20}
            height={20}
            className="ml-auto"
            onClick={(e) => {
              e.stopPropagation()
              onSettingsClick()
            }}
          />
        )}
      </button>
    </li>
  )
}
