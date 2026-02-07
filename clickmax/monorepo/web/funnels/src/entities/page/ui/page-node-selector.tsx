import * as Avatar from '@radix-ui/react-avatar'
import * as Checkbox from '@radix-ui/react-checkbox'
import { forwardRef, useEffect, useRef } from 'react'
import type { BuilderNodes } from '@/entities/builder/model/builder-store.js'
import { cn } from '@/shared/lib/classnames'
import { getLastPathSegment } from '@/shared/lib/get-last-path-segment'
import type { ProductNode, ThankYouNode, TrafficNode } from '@/shared/model/node-contracts'
import { Check } from '@/shared/ui/icons'
import { TagNodeType } from '@/shared/ui/tag-node-type'
import { useGetPageDetailsQuery } from '../model/use-get-page-details-query'

type PageNodeTypes = ProductNode | TrafficNode | ThankYouNode

const PageNodeItem = forwardRef<
  HTMLDivElement,
  PageNodeTypes & {
    onSelect: (selectedNodeId: string) => void
    value?: string
  }
>(
  (
    {
      id,
      onSelect,
      value,
      data,
    }: PageNodeTypes & {
      onSelect: (selectedNodeId: string) => void
      value?: string
    },
    ref,
  ) => {
    const checkboxId = `checkbox-${id}`
    const isSelected = Array.isArray(value) ? value.includes(id) : value === id

    const { data: page } = useGetPageDetailsQuery(data.pageId)

    return (
      <div ref={ref}>
        <Checkbox.Root
          value={id}
          id={checkboxId}
          checked={isSelected}
          onCheckedChange={() => {
            onSelect(id)
          }}
          className={cn(
            'flex w-full items-center justify-between rounded-[14px] bg-[#ffffffcc] px-4 py-3 shadow-product focus-visible:hidden',
          )}
          style={
            isSelected
              ? {
                  background:
                    'radial-gradient(209.57% 249.28% at 225.81% -136.26%, rgba(254, 255, 228, 0.16) 0%, rgb(212 255 0 / 6%) 100%), radial-gradient(601.22% 333.44% at 278.6% -204.67%, rgba(254, 255, 228, 0.20) 0%, rgba(212, 255, 0, 0.00) 100%), rgba(239, 241, 242, 0.80)',
                }
              : undefined
          }
        >
          <div className="flex items-center gap-4">
            <Avatar.Root className="h-[64px] w-[64px] overflow-hidden rounded-lg">
              <Avatar.Image
                src={page?.imageUrl || ''}
                alt={page?.name}
                className="h-full w-full object-cover"
              />
              <Avatar.Fallback
                className="flex h-full w-full items-center justify-center bg-[#F0F2F5] font-inter font-semibold text-neutral-dark"
                delayMs={100}
              >
                {page?.name.substring(0, 2).toUpperCase()}
              </Avatar.Fallback>
            </Avatar.Root>

            <div className="flex flex-col gap-1">
              <TagNodeType nodeType={page?.type} isLoading={!page} isSelected={isSelected} />

              <span className="text-start font-inter font-medium text-neutral-ultra-dark text-xs">
                {page?.name}
              </span>

              <span className="text-start font-inter font-normal text-[#03A0F0] text-xs leading-[150%]">
                {page?.url ? `.../${getLastPathSegment(page.url)}` : ''}
              </span>
            </div>
          </div>

          <div className="flex gap-3 self-start">
            <div
              className={cn(
                'h-5 w-5 cursor-pointer rounded-full border border-[#0000000a] bg-white',
                {
                  'shadow-[0px_1.333px_2.667px_0px_rgba(28,32,36,0.18)]': !isSelected,
                },
              )}
            >
              <Checkbox.Indicator className="relative flex h-full w-full items-center justify-center rounded-md after:h-full after:w-full after:rounded-full after:border after:border-[rgba(255,255,255,0.48)] after:bg-black-base after:shadow-switch">
                <Check className="absolute stroke-white p-[1px]" />
              </Checkbox.Indicator>
            </div>
          </div>
        </Checkbox.Root>
      </div>
    )
  },
)

PageNodeItem.displayName = 'PageNodeItem'

interface PageNodeSelectorProps {
  nodes: BuilderNodes
  onSelect: (selectedNodeId: string) => void
  value?: string
  className?: string
}

export function PageNodeSelector({ nodes, onSelect, value, className }: PageNodeSelectorProps) {
  const refs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    if (typeof value === 'string' && refs.current[value]) {
      refs.current[value]!.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      })
    }
  }, [value])

  return (
    <div
      className={cn('flex max-h-[480px] w-full flex-col gap-2.5 overflow-y-auto p-1', className)}
    >
      {nodes
        .filter((node) => node.type !== 'conditional')
        .map((node) => {
          const nodeInfo = node as PageNodeTypes
          return (
            <PageNodeItem
              {...nodeInfo}
              key={nodeInfo.id}
              ref={(el) => {
                refs.current[nodeInfo.id] = el
              }}
              onSelect={onSelect}
              value={value}
            />
          )
        })}
    </div>
  )
}
