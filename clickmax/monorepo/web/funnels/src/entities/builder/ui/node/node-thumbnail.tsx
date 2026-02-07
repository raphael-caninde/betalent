import { Icons } from '@clickmax/ui'
import { useState } from 'react'
import { cn } from '@/shared/lib/classnames'
import type { PossibleNode } from '@/shared/model/node-contracts'
import { ChangeFlow, ConnectEdges, EditPen, Eye, PagePlaceholder, Plus } from '@/shared/ui/icons'
import { type MoreOptions, NodeMoreOptions } from './node-more-options'

interface NodeThumbnailProps {
  thumbnail?: string
  onClick?: () => void
  onEditClick?: () => void
  onAddClick?: () => void
  onRemoveClick?: () => void
  onChangeFlowClick?: () => void
  onNodeConnectClick?: () => void
  loading?: boolean
  containerClassName?: string
  nodeType?: PossibleNode['type']
  imgClassName?: string
  options?: MoreOptions[]
}

export function NodeThumbnail({
  onClick,
  onEditClick,
  onAddClick,
  onRemoveClick,
  onChangeFlowClick,
  onNodeConnectClick,
  thumbnail,
  loading,
  containerClassName,
  imgClassName,
  options,
}: NodeThumbnailProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  /* const icons = {
    product: PageProduct,
    traffic: PageCapture,
    thankyou: PageThankYou,
    conditional: PagePlaceholder,
  }
  const PageIcon = nodeType ? icons[nodeType] : PagePlaceholder
 */
  return (
    <div
      className={cn(
        'nodrag group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden bg-container-background',
        {
          group: !isDropdownOpen,
          '': !!thumbnail,
        },
        containerClassName,
      )}
    >
      {thumbnail && (
        <div
          className="absolute inset-0 z-0 opacity-10"
          style={{
            backgroundImage: `url(${thumbnail})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundColor: 'white',
          }}
        />
      )}
      <div
        className={cn(
          'center-vertically group-hover:-translate-y-[364px] relative z-10 h-full w-full transition-transform duration-300',
          {
            'pb-0': thumbnail,
            '-translate-y-[364px]': isDropdownOpen,
            'group-hover:-translate-y-[364px]': !isDropdownOpen,
          },
        )}
      >
        {(() => {
          if (loading) return <div className="h-full w-full animate-pulse rounded bg-white" />

          return thumbnail ? (
            <div className="group h-full w-full">
              <img
                src={thumbnail}
                alt="Thumbnail"
                className={cn('h-full w-full rounded-t-3xl object-cover', imgClassName)}
              />
            </div>
          ) : (
            <PagePlaceholder />
          )
        })()}
      </div>
      <div
        className={cn(
          'center-vertically !translate-y-[-200px] group-hover:!-translate-y-1/2 absolute flex h-[240px] w-[320px] items-center justify-center gap-2.5 rounded-xl pt-3 opacity-0 transition-transform duration-300 group-hover:opacity-100',
          {
            '!-translate-y-1/2': isDropdownOpen,
            '!translate-y-[-200px] group-hover:!-translate-y-1/2': !isDropdownOpen,
          },
        )}
      >
        {onClick && (
          <button
            type="button"
            onClick={onClick}
            className="group flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#FFF] hover:bg-white hover:shadow-nodeButton"
          >
            <Eye className="stroke-neutral-dark" />
          </button>
        )}
        {onEditClick && (
          <button
            type="button"
            onClick={onEditClick}
            className="group flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#FFF] hover:bg-white hover:shadow-nodeButton"
          >
            <EditPen className="stroke-neutral-dark" />
          </button>
        )}
        {onAddClick && (
          <button
            type="button"
            onClick={onAddClick}
            className="group flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#FFF] hover:bg-white hover:shadow-nodeButton"
          >
            <Plus className="stroke-neutral-dark" />
          </button>
        )}
        {onChangeFlowClick && (
          <button
            type="button"
            onClick={onChangeFlowClick}
            className="group flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#FFF] hover:bg-white hover:shadow-nodeButton"
          >
            <ChangeFlow className="stroke-neutral-dark" />
          </button>
        )}
        {onNodeConnectClick && (
          <button
            type="button"
            onClick={onNodeConnectClick}
            className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#F8F9FA] shadow-switch hover:bg-primary-v2"
          >
            <ConnectEdges className="stroke-neutral-ultra-dark" />
          </button>
        )}
        {onRemoveClick && (
          <button
            type="button"
            onClick={onRemoveClick}
            className="group flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#FFF] hover:bg-white hover:shadow-nodeButton"
          >
            <Icons.Delete className="stroke-[#C5004C]" />
          </button>
        )}
        {options && (
          <div
            role="menu"
            className="group flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#FFF] hover:bg-white hover:shadow-nodeButton"
            onMouseEnter={() => setIsDropdownOpen(true)}
            onMouseLeave={() => setIsDropdownOpen(false)}
          >
            <NodeMoreOptions options={options} />
          </div>
        )}
      </div>
    </div>
  )
}
