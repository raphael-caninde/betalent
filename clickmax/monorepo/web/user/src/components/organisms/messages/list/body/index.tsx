import type { ListMessagesParams } from '@clickmax/hermes-sdk'
import { Input } from '@clickmax/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import DropdownPortal from '@/components/atoms/dropdown-portal'
import Icons from '@/components/atoms/icons'
import { useMessageRows } from '@/components/atoms/message-rows'
import Switch from '@/components/atoms/switch'
import ElevioModal from '@/components/molecules/elevio-modal'
import PaginationStates from '@/components/molecules/pagination-states'
import RadioGroup from '@/components/molecules/radio-group'
import { messageStatus } from '@/constants/message-status'
import useRouterHook from '@/hook/use-router'
import { useListMessageQuery } from '@/services/hermes/use-hermes-query'
import { messageFiltersActions, messageFiltersStore } from '@/store/ducks/messages-filters'
import NotFound from '../not-found'
import Table from '../table'
import { LoadingBody, LoadingFilter, LoadingStates } from './loading'

export default function Body() {
  const { t: translations } = useTranslation()
  const tFilters = translations('Automations.Filters', { returnObjects: true })
  const { filters: messageFilters } = useSnapshot(messageFiltersStore)
  const { isWhatsapp } = useRouterHook()

  const [name, setName] = useState('')

  const platform = isWhatsapp ? 'whatsapp' : 'email'
  const messageStatusItems = messageStatus.map((status) => ({
    id: status,
    title: translations(`Messages.Table.Status.${status}`),
  }))
  const queryParams = { ...messageFilters, platform, name } as ListMessagesParams
  const { data: messages, isLoading } = useListMessageQuery(queryParams)

  const rows = useMessageRows(messages?.data)

  const filterByStatus: any[] = [
    {
      component: (
        <RadioGroup
          optionClass="mb-0 gap-1 cursor-pointer p-1"
          itemsClass="items-start justify-start"
          textClass="!text-sm !text-subtitle"
          itens={messageStatusItems}
          value={''}
          onChange={() => {}}
          className="w-full"
        />
      ),
    },
  ]

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex w-full flex-col gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:pb-10 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <div className="w-full items-center justify-between gap-4">
          {isLoading && !name.length ? (
            <LoadingFilter />
          ) : (
            <div className="flex w-full items-center justify-end">
              <div className="hidden items-center gap-2">
                <DropdownPortal
                  options={filterByStatus}
                  controller={false}
                  closeFunction={() => {}}
                  clearButtonFunction={() => {}}
                  confirmButtonFunction={() => {}}
                  buttonClass="flex gap-2 py-4 max-h-10 bg-white px-3 rounded-full border"
                >
                  <div className="flex cursor-pointer">{tFilters.filterStatus}</div>
                </DropdownPortal>

                <div className="max-h-10 items-center gap-2 rounded-full border-2 p-6">
                  <p className="font-medium text-[#1F2123] text-base leading-[150%]">
                    {tFilters.showArchived}
                  </p>

                  <Switch enabled />
                </div>
              </div>

              <div className="flex max-h-10 max-w-[320px] gap-4 rounded-full border border-gray-200 bg-white px-3 py-[10px]">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none bg-white p-0">
                  <Icons.Search width={20} height={20} className="stroke-[#DEE0E2]" />
                </Input.Adornment>
                <Input.Field
                  className="min-h-full rounded-l-none p-0 shadow-none ring-0"
                  placeholder={tFilters.filterName}
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                />
              </div>
            </div>
          )}
        </div>

        {isLoading ? (
          <LoadingBody />
        ) : messages?.data && messages?.data.length > 0 ? (
          <Table rows={rows} />
        ) : (
          <NotFound />
        )}

        <div className="flex w-full">
          {isLoading ? (
            <LoadingStates />
          ) : (
            (messages?.data || [])?.length > 0 &&
            messages?.meta && (
              <PaginationStates
                page={messageFilters.page ?? 1}
                perPage={messageFilters.perPage ?? 10}
                onChangePage={(pages) => messageFiltersActions.setPagination(pages)}
                onChangePerPage={(perPages) => messageFiltersActions.setPerPage(perPages)}
                limitPages={messages?.meta.countPages}
              />
            )
          )}
        </div>
      </div>

      <ElevioModal category="Mensagens" />
    </div>
  )
}
