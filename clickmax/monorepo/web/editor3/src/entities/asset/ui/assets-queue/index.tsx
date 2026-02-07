import { cn } from '@/shared/lib/classnames'
import { ChevronDown, Delete } from '@/shared/ui/icons'
import type { AssetQueue } from '../../model/state'
import { AssetItem } from '../asset-item'

interface AssetsQueueProps {
  queue: Readonly<Readonly<Array<AssetQueue>>>
  show: boolean
  isCollapsed: boolean
  onCollapseChange: (value: boolean) => void
  onShowChange: (value: boolean) => void
  onCancel: (asset: AssetQueue) => void
  onRemove: (asset: AssetQueue) => void
}

export function AssetsQueue({
  queue,
  show,
  isCollapsed,
  onCollapseChange,
  onShowChange,
  onRemove,
  onCancel,
}: AssetsQueueProps) {
  return queue.length > 0 && show ? (
    <div className="absolute bottom-0 left-4 w-[276px]">
      <div className="flex items-center justify-between rounded-t-2xl bg-primary-600 px-4 py-3">
        <p className="font-extrabold text-white text-xs tracking-tighter">
          Carregando{' '}
          {queue.filter(({ status }) => ['error', 'uploading', 'success'].includes(status)).length}/
          {queue.length} arquivos
        </p>

        <div className="flex gap-1">
          <button onClick={() => onCollapseChange(!isCollapsed)}>
            <ChevronDown
              className={cn('stroke-white', {
                'rotate-180': isCollapsed,
              })}
              width={16}
              height={16}
            />
          </button>

          {queue.filter(({ status }) => ['waiting', 'uploading'].includes(status)).length === 0 && (
            <button onClick={() => onShowChange(false)}>
              <Delete width={16} height={16} className="stroke-white" />
            </button>
          )}
        </div>
      </div>

      {!isCollapsed && (
        <ul className="bg-white">
          {queue.map((asset) => (
            <AssetItem
              key={asset.id}
              {...asset}
              onCancel={() => {
                onCancel(asset)
              }}
              onRemove={() => {
                onRemove(asset)
              }}
            />
          ))}
        </ul>
      )}
    </div>
  ) : null
}
