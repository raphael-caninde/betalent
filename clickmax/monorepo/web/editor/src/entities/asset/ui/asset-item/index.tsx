import { useState } from 'react'
import { byteFormatter } from '@/shared/lib/format-helpers'
import {
  AudioFile,
  Checkmark,
  CompactedFile,
  DeleteCircle,
  FileIcon,
  HtmlFile,
  ImageFile,
  Spinner,
  VideoFile,
} from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'
import type { AssetQueue } from '../../model/state'

interface AssetItemProps extends Omit<AssetQueue, 'cancelTokenSource'> {
  onCancel: () => void
  onRemove: () => void
}

export function AssetItem({
  preview,
  name,
  size,
  type = 'image',
  status,
  error,
  onCancel,
  onRemove,
}: AssetItemProps) {
  const [iconHovered, setIconHovered] = useState(false)

  const typeIcons: Record<string, JSX.Element> = {
    video: <VideoFile width={32} height={32} />,
    file: <FileIcon width={32} height={32} />,
    audio: <AudioFile width={32} height={32} />,
    image: <ImageFile width={32} height={32} />,
    code: <HtmlFile width={32} height={32} />,
    zip: <CompactedFile width={32} height={32} />,
  }

  return (
    <li className="flex items-center justify-between border-gray-200 border-b px-4 py-6 font-semibold text-gray-900 text-xs tracking-tighter">
      <div className="mr-4 flex items-center gap-4">
        {type === 'image' ? <img src={preview} className="h-8 w-8 rounded" /> : typeIcons[type]}
        <div>
          <p className="max-w-[100px] truncate">{name}</p>
          {error && <p className="mt-2 text-red-600">{error}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span>{byteFormatter.format(size)}</span>

        {(() => {
          switch (status) {
            case 'success':
              return <Checkmark className="fill-green-600" />
            case 'error':
              return (
                <div onClick={onRemove}>
                  <Tooltip message="Remover" delayDuration={200} side="top">
                    <div>
                      <DeleteCircle className="fill-gray-600" />
                    </div>
                  </Tooltip>
                </div>
              )
            default:
              return (
                <div
                  onMouseEnter={() => setIconHovered(true)}
                  onMouseLeave={() => setIconHovered(false)}
                  onClick={onCancel}
                >
                  {iconHovered ? (
                    <Tooltip message="Cancelar" delayDuration={200} side="top">
                      <div>
                        <DeleteCircle className="fill-red-600" />
                      </div>
                    </Tooltip>
                  ) : (
                    <Spinner className="animate-spin stroke-primary-200" />
                  )}
                </div>
              )
          }
        })()}
      </div>
    </li>
  )
}
