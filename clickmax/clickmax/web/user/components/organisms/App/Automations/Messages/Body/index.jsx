'use client'

import { Badge, Button, Icons as IconsDS, Input } from '@clickmax/ui'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { debounce } from 'lodash'
import Link from 'next/link'

import { PaginationStates, RadioGroup } from '@/components/molecules'
import { Icons, NewPopover, TooltipIcon } from '@/components/atoms'
import FiltersMessagesDrawer from '../FiltersMessagesDrawer'
import { drawerActions } from '@/store/ducks/drawer'
import { globalActions, globalStore } from '@/store'
import DuplicateModal from '../DuplicateModal'
import { Modals, Drawers } from '@/constants'
import DeleteModal from '../DeleteModal'
import { cn } from '@/utils/classnames'
import Table from '../Table'
import { WorkflowType } from '@/utils/workflow'
import { messageActions } from '@/store/ducks/message'

export default function Body () {
  const t = useTranslations('Messages')
  const tAutomationTable = useTranslations('Automations.Table')
  const tFilters = useTranslations('Automations.Filters')
  const tNotFound = useTranslations('Automations.NotFound')
  const tNotFoundFiltered = useTranslations('Automations.NotFoundFiltered')

  const { projectSlug } = useParams()
  const router = useRouter()

  const {
    message: { listAll, refetch },
    messageFilters
  } = useSnapshot(globalStore)

  const getMessageList = () => {
    const { page, perPage, orderByMode, name, platform } = messageFilters.filters

    const params = {
      page,
      perPage,
      orderByMode,
      orderBy: 'createdAt',
      name,
      service: 'broadcast',
      ...(platform ? { platform } : {}),
    }

    if (orderByMode) {
      const orderData = orders?.find(item => item.id === orderByMode)

      params.orderBy = orderData.orderBy
      params.orderByMode = orderData.orderByMode
    }

    globalActions.message.listAll(params)
  }

  useEffect(() => {
    globalActions.messageFilters.setPagination('page', 1)
  }, [messageFilters.filters.name, messageFilters.filters.orderByMode, messageFilters.filters.platform])

  useEffect(() => {
    messageActions.refetch()
  }, [messageFilters.filters])

  useEffect(() => {
    getMessageList()
  }, [refetch])

  function applyDrawerFilters (filters) {
    globalActions.messageFilters.setPlatform(filters.platform)
  }

  function cleanDrawerFilters () {
    globalActions.messageFilters.setPlatform(null)
  }

  const debouncedSave = useCallback(
    debounce((value) => {
      globalActions.messageFilters.setName(value)
    }, 1000),
    [],
  )

  const orders = [
    {
      id: 'recent',
      orderBy: 'createdAt',
      orderByMode: 'desc',
      title: tFilters('recents'),
    },
    {
      id: 'name-asc',
      orderBy: 'name',
      orderByMode: 'asc',
      title: tFilters('nameAz'),
    },
    {
      id: 'name-desc',
      orderBy: 'name',
      orderByMode: 'desc',
      title: tFilters('nameZa'),
    },
  ]

  const statusColorScheme = {
    sending: 'green',
    draft: 'gray',
    sent: 'blue',
  }

  const contentFormat = {
    video: t('Table.TypeContent.video'),
    audio: t('Table.TypeContent.audio'),
    image: t('Table.TypeContent.image'),
    file: t('Table.TypeContent.file'),
  }

  const calculateDaysAgo = (date) => {
    const today = new Date()
    const lastModified = new Date(date)
    const differenceInTime = today - lastModified
    const differenceInDays = Math.floor(differenceInTime / (1000 * 3600 * 24))
    return differenceInDays
  }

  function openDuplicateMessageModal (messageId) {
    globalActions.modal.open({ id: Modals.DUPLICATE_MESSAGE, info: { id: messageId } })
  }

  const Options = [
    {
      id: 'edit',
      name: t('Body.editLabel'),
      icon:
        <Icons.Edit
          height={20}
          width={20}
          className='stroke-heading hover:stroke-heading pointer-events-none'
        />,
      action: item => router.push(`/projects/${projectSlug}/automations/messages/${item.platform}/${item.id}/edit`)
    },
    {
      id: 'duplicate',
      name: t('Body.duplicateLabel'),
      icon:
        <Icons.CopyDuplicate
          height={20}
          width={20}
          stroke='#363940'
          className='stroke-heading hover:stroke-heading pointer-events-none'
        />,
      action: item => openDuplicateMessageModal(item.id)
    },
    {
      id: 'delete',
      name: t('Body.deleteLabel'),
      icon:
        <Icons.Delete
          height={20}
          width={20}
          className='stroke-heading hover:stroke-heading pointer-events-none'
        />,
      action: item => globalActions.modal.open({ id: Modals.DELETE_MESSAGE, info: { id: item.id, name: item.name } })
    }
  ]

  const rows = listAll.data?.map(message => [
    {
      item: (
        <div className='flex flex-col w-full max-w-[300px] gap-6 pr-5'>
          <div className='flex flex-row gap-3 items-center'>
            <Badge colorScheme={
              message.lastSentAt
                ? statusColorScheme.sending
                : statusColorScheme.draft
              }>
                {message.lastSentAt ? t('Table.Status.sent') : t('Table.Status.draft')}
            </Badge>
            <p className='text-details-outline text-[9px] font-semibold leading-tight tracking-tight uppercase max-w-[150px]'>
              {tAutomationTable.rich('lastEdition', {
                tag: () => <span>{calculateDaysAgo(message.createdAt)}</span>
              })}
            </p>
          </div>
          <div>
            <p className='text-heading text-lg font-semibold font-manrope leading-snug max-w-[300px] truncate'>
              {message.name}
            </p>
          </div>
        </div>
      ),
    },
    {
      item: (
        <div className='flex flex-col w-full max-w-[300px] gap-6 px-5 border-l border-details-line'>
          <p className='text-[#60666d] text-[9px] font-semibold font-manrope uppercase'>
            {tAutomationTable('trigger')}
          </p>
          <div className='flex flex-row gap-2 items-center'>
            {message.platform ? WorkflowType[message.platform] : ''}
            <p className='text-subtitle text-xs font-medium font-manrope max-w-[300px] truncate'>
              {message.contents?.length > 0 ? message.contents[0]?.format === 'text' ? message.contents[0]?.content : contentFormat[message.contents[0]?.format] : t('Table.TypeContent.none')}
            </p>
          </div>
        </div>
      ),
    },
    {
      item: <div className='w-full' />
    },
    {
      item: (
        <div className='flex items-center justify-end gap-6 invisible group-hover/row:visible'>
          <button onClick={() => openDuplicateMessageModal(message.id)}>
            <TooltipIcon title={t('Body.duplicate')}>
              <Icons.CopyDuplicate
                height={20}
                width={20}
                className='stroke-subtitle hover:stroke-heading pointer-events-none'
              />
            </TooltipIcon>
          </button>
        </div>
      ),
    },
    {
      item: (
        <div className='pl-6 min-w-[114px]'>
          <Link
            passHref
            href={`/projects/${projectSlug}/automations/messages/${message.platform}/${message.id}/edit`}
          >
            <button className='w-full h-[32px] bg-white rounded-[32px] shadow border border-details-outline text-heading text-sm font-semibold font-manrope leading-tight'>
              <TooltipIcon title={t('Body.edit')}>
                {t('Body.editLabel')}
              </TooltipIcon>
            </button>
          </Link>
        </div>
      )
    },
    {
      item: (
        <div className='w-auto pl-1'>
          <NewPopover.Root>
            <NewPopover.Trigger>
              <Button
                type='button'
                className='flex items-center justify-center gap-4 h-[42px] round1ed-[32px] bg-white'
              >
                <Icons.Dots
                  height={20}
                  width={20}
                  className='stroke-subtitle hover:stroke-heading pointer-events-none'
                />
              </Button>
            </NewPopover.Trigger>
            <NewPopover.Content align='end' className='max-w-[250px]'>
              <ul className="flex flex-col w-full items-start rounded-2xl">
                {Options.map(item => (
                  <li
                    key={item.id}
                    onClick={() => item.action(message)}
                    className="flex h-14 py-4 px-5 items-center gap-6 self-stretch rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer"
                  >
                    {item.icon}
                    <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                      {item.name}
                    </span>
                  </li>
                ))}
              </ul>
            </NewPopover.Content>
          </NewPopover.Root>
        </div>
      )
    }
  ])

  const isEmptyState = rows?.length === 0 && globalActions.messageFilters.stateIsEqual()
  const isEmptyStateFiltered = rows?.length === 0 && !globalActions.messageFilters.stateIsEqual()

  return (
    <>
      <div className={cn('flex h-[42px] items-center gap-8 self-stretch py-12 px-6', {
        hidden: isEmptyState,
      })}>
        <div className='flex items-center gap-4 flex-1'>
          <div className='relative flex flex-1 border border-[#d7dde6] rounded-[32px]'>
            <Input.Adornment className='rounded-r-none rounded-l-[32px] border-0 pl-6 py-2 bg-white'>
              <IconsDS.Search
                width={24}
                height={24}
                className='shrink-0 stroke-black-base'
              />
            </Input.Adornment>

            <Input.Field
              onChange={value => debouncedSave(value?.currentTarget?.value)}
              placeholder={tFilters('nameMessageLabel')}
              className='border border-[#d7dde6] border-l-0 rounded-l-none !shadow-none !ring-0'
            />
          </div>

          <Button
            type='button'
            className={'flex h-10 w-auto py-[10px] px-[14px] items-center justify-center gap-2 rounded-[32px] border border-gray-300 bg-white shadow-box-shadow'}
            onClick={() => drawerActions.open({ id: Drawers.MESSAGE_FILTERS })}
          >
            <IconsDS.Filters width={20} height={20} className='stroke-black-base' />

            <span className='text-black-base text-sm font-semibold leading-[120%]'>
              {tFilters('filter')}
            </span>
          </Button>

          <NewPopover.Root>
            <NewPopover.Trigger>
              <Button
                type='button'
                className={'flex items-center justify-center h-[42px] w-auto gap-2 py-[10px] px-[14px] rounded-[32px] border border-gray-300 bg-white shadow-box-shadow'}
              >
                <Icons.OrderArrows width={20} height={20} className='stroke-black-base' />

                <span className='text-black-base text-sm font-semibold leading-[120%]'>
                  {tFilters('order')}
                </span>
              </Button>
            </NewPopover.Trigger>
            <NewPopover.Content align='end' className='max-w-[250px]'>
              <RadioGroup
                optionClass='flex justify-start items-center gap-6 px-5 py-4 rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer'
                itemsClass='items-center justify-center'
                textClass='!text-sm !text-subtitle'
                itens={orders}
                value={messageFilters.filters.orderByMode}
                onChange={value => globalActions.messageFilters.setOrder(value)}
                className='w-full gap-0'
              />
            </NewPopover.Content>
          </NewPopover.Root>
        </div>
      </div>

      {isEmptyState && (
        <div className="flex flex-col">
          <div className="flex flex-col py-[216px] gap-8">
            <span className="text-center text-heading text-3xl font-semibold leading-tight">
              {tNotFound('titleMessage')}
            </span>
            <span className="text-center text-heading text-base font-semibold leading-tight">
              {tNotFound('descriptionMessage')}
            </span>
          </div>

          <div className="flex items-stretch gap-6">
            <div className="flex flex-col grow rounded-2xl p-6 gap-[108px] h-full bg-white">
              <span className="text-heading text-xl font-semibold leading-tight">
                {tNotFound('Card1.title')}
              </span>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card1.description1')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card1.description2')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card1.description3')}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col grow rounded-2xl p-6 gap-[108px] h-full bg-white">
              <span className="text-heading text-xl font-semibold leading-tight">
                {tNotFound('Card2.title')}
              </span>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card2.description1')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card2.description2')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card2.description3')}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col grow rounded-2xl p-6 gap-[108px] h-full bg-white">
              <span className="text-heading text-xl font-semibold leading-tight">
                {tNotFound('Card3.title')}
              </span>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card3.description1')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card3.description2')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <IconsDS.Check />
                  <span className="text-[#4D5258] text-xs font-medium leading-tight">
                    {tNotFound('Card3.description3')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isEmptyStateFiltered && (
        <div className="flex flex-col items-center py-[88px] gap-4">
          <div className="w-[48px] h-[48px] flex items-center justify-center shadow-md rounded-[10px] border border-[#EAECF0] bg-white">
            <IconsDS.Filters />
          </div>
          <span className="text-center text-heading text-3xl font-semibold leading-tight mb-2">
            {tNotFoundFiltered('title')}
          </span>
          <span className="text-center text-heading text-base font-semibold leading-tight">
            {tNotFoundFiltered('description')}
          </span>
        </div>
      )}

      {!isEmptyState && !isEmptyStateFiltered && (
        <>
          <Table rows={rows} />

          <PaginationStates
            page={messageFilters.filters.page}
            perPage={messageFilters.filters.perPage}
            onChangePage={page =>
              globalActions.messageFilters.setPagination('page', page)
            }
            onChangePerPage={perPage =>
              globalActions.messageFilters.setPagination('perPage', perPage)
            }
            limitPages={listAll.meta.pages}
            limitItems={listAll.meta.itens}
          />
        </>
      )}

      <FiltersMessagesDrawer
        applyFilters={applyDrawerFilters}
        cleanFilters={cleanDrawerFilters}
      />

      <DeleteModal />
      <DuplicateModal />
    </>
  )
}
