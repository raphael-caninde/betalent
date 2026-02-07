import * as Tabs from '@radix-ui/react-tabs'
import { cn } from '@/shared/lib/classnames'
import type { AssetFolder } from '../../model/types'
import { FolderItem } from '../folder-item'

interface FoldersProps {
  currentFolderId: string | undefined
  folders: Readonly<Array<AssetFolder>>
  onSelectFolder: (folderId: string | undefined) => void
  onSettingsClick: (folder: AssetFolder) => void
  containerClassName?: string
  name?: string
}

export function Folders({
  currentFolderId,
  folders,
  onSelectFolder,
  onSettingsClick,
  containerClassName,
  name = 'Todas as imagens',
}: FoldersProps) {
  return (
    <ul className={cn('mt-4', containerClassName)}>
      <Tabs.Trigger value="folder" key="default">
        <FolderItem
          id="default"
          name={name}
          active={currentFolderId === undefined}
          onClick={() => onSelectFolder(undefined)}
        />
      </Tabs.Trigger>

      {folders.map((folder) =>
        folder.isGlobal ? (
          <Tabs.Trigger value="folder" key={folder.id}>
            <FolderItem
              id={folder.id}
              name={folder.name}
              active={currentFolderId === folder.id}
              onClick={() => onSelectFolder(folder.id)}
            />
          </Tabs.Trigger>
        ) : (
          <Tabs.Trigger value="folder" key={folder.id}>
            <FolderItem
              id={folder.id}
              name={folder.name}
              active={currentFolderId === folder.id}
              onClick={() => onSelectFolder(folder.id)}
              onSettingsClick={() => onSettingsClick(folder)}
            />
          </Tabs.Trigger>
        ),
      )}
    </ul>
  )
}
