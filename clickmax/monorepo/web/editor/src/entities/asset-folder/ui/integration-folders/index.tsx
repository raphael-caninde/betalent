import * as Tabs from '@radix-ui/react-tabs'
import type { AssetFolder } from '../../model/types'
import { IntegrationFolderItem } from '../integration-folder-item'

interface IntegrationAssetFolder extends AssetFolder {
  icon: JSX.Element
}

interface IntegrationFoldersProps {
  currentFolderId: string | undefined
  folders: Readonly<Array<IntegrationAssetFolder>>
  onSelectFolder: (folderId: string | undefined) => void
}

export function IntegrationFolders({
  currentFolderId,
  folders,
  onSelectFolder,
}: IntegrationFoldersProps) {
  return (
    <ul className="mt-4">
      {folders.map((folder) => (
        <Tabs.Trigger value={folder.id} key={folder.id}>
          <IntegrationFolderItem
            key={folder.id}
            name={folder.name}
            active={currentFolderId === folder.id}
            onClick={() => onSelectFolder(folder.id)}
            icon={folder.icon}
          />
        </Tabs.Trigger>
      ))}
    </ul>
  )
}
