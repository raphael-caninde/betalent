import { Dropdown, Input, Skeleton } from '@clickmax/ui'
import { format } from 'date-fns'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import ElevioModal from '@/components/molecules/elevio-modal'
import ExceededBanner from '@/components/molecules/exceeded-banner'
import PaginationStates from '@/components/molecules/pagination-states'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import { useListTagsFilterQuery } from '@/services/crm/use-crm-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import {
  openDeleteTagModal,
  openDuplicateTagModal,
  openExceededModal,
} from '@/store/modals/open-modals'
import NotFound from '../not-found'
import Table from '../table'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('Tags.Body', { returnObjects: true })

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [tagNameFilter, setTagNameFilter] = useState('')

  const { data: tags, isPending } = useListTagsFilterQuery({
    page,
    perPage,
    name: tagNameFilter,
  })

  const { data: user } = useUserQuery()

  const limitReached = user?.access?.features?.tags
    ? (tags?.data?.length ?? 0) >= user?.access?.features?.tags
    : false

  function menu(tag: any) {
    return [
      {
        id: 'duplicate-tag',
        action: () => {
          if (limitReached) {
            void openExceededModal({ type: 'tags' })
            return
          }
          void openDuplicateTagModal({
            name: tag.name,
            id: tag.id,
          })
        },
        href: null,
        label: t.duplicate,
        icon: Icons.Copy,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
      {
        id: 'delete-tag',
        action: () =>
          void openDeleteTagModal({
            id: tag.id,
          }),
        href: null,
        label: t.delete,
        icon: Icons.Delete,
        close: false,
        danger: true,
        extraShow: false,
        extra: null,
      },
    ]
  }

  const { openTooltip } = useCopyToClipboard()

  const rows = tags?.data?.map((tag, index) => [
    {
      id: 1,
      item: (
        <div className="flex w-full items-center justify-between">
          <Tooltip message={tag.name} side="top" open={openTooltip[index]} delayDuration={100}>
            <p className="flex w-full flex-nowrap truncate text-end">{tag.name}</p>
          </Tooltip>

          <Dropdown.Root>
            <Dropdown.Trigger>
              <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                <Icons.Dots className="h-4 w-4 stroke-[#1f2123]" />
              </div>
            </Dropdown.Trigger>
            <Dropdown.Content
              arrowPadding={500}
              side="right"
              sideOffset={5}
              className="z-30 flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
            >
              {menu(tag).map((item) => {
                return (
                  <Dropdown.Item
                    key={item.id}
                    className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                    onSelect={() => {
                      if (item.action) {
                        void item.action()
                      }
                    }}
                    asChild
                  >
                    <div className="flex w-full items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center">
                        <item.icon
                          className={cn('h-4 w-4 stroke-[#697077]', {
                            'stroke-[#C5004C]': item.danger,
                          })}
                        />
                      </div>
                      <span
                        className={cn('flex-1 text-left font-inter text-[#697077] text-sm', {
                          'text-[#C5004C]': item.danger,
                        })}
                      >
                        {item.label}
                      </span>
                      <span
                        className={cn(
                          'invisible font-inter font-medium text-[#84cc16] text-[10px]',
                          {
                            visible: item.extraShow,
                          },
                        )}
                      >
                        {item.extra}
                      </span>
                    </div>
                  </Dropdown.Item>
                )
              })}
              <Dropdown.Arrow className="fill-white" />
            </Dropdown.Content>
          </Dropdown.Root>
        </div>
      ),
      className:
        'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      id: 2,
      item: (
        <div className="flex w-full min-w-[166px] items-center gap-2">
          <div className="h-4 w-4 rounded-full" style={{ backgroundColor: `#${tag.color}` }} />
          <p className="flex max-w-[166px] flex-nowrap truncate text-end">#{tag.color}</p>
        </div>
      ),
      className: 'w-[220px] min-w-[220px] sm:rounded-l-[4px] pl-8',
    },
    {
      id: 3,
      item: (
        <div className="flex w-full min-w-[166px] items-center justify-between">
          <p className="flex max-w-[166px] flex-nowrap truncate text-end">
            {format(tag.createdAt, 'dd/MM/yyyy')}
          </p>
        </div>
      ),
      className: 'w-[220px] min-w-[220px]',
    },
  ])

  return (
    <div className="flex w-full flex-col gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
      <ExceededBanner
        type="tags"
        current={tags?.data?.length || 0}
        limit={user?.access?.features?.tags || 0}
      />

      <div className="relative flex w-full max-w-[260px]">
        <Input.Field
          placeholder="Buscar"
          id="url"
          value={tagNameFilter}
          onChange={(e) => setTagNameFilter(e.target.value)}
          version="simple"
          className="rounded-full pl-9"
        />
        <Icons.Search className="-translate-y-1/2 absolute top-1/2 left-3 size-4 stroke-[#DEE0E2]" />
      </div>

      {isPending && <Skeleton className="mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]" />}
      {(rows && rows?.length > 0) || tags ? (
        <div>{rows ? <Table rows={rows} /> : null}</div>
      ) : (
        <NotFound />
      )}

      {rows && rows?.length > 0 && (
        <PaginationStates
          page={page}
          perPage={perPage}
          onChangePage={(pages) => setPage(pages)}
          onChangePerPage={(perPages) => setPerPage(perPages)}
          limitPages={tags?.meta.countPages || 0}
        />
      )}
      <ElevioModal category="Leads" />
    </div>
  )
}
