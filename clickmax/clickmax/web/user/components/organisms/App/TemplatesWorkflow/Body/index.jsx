'use client'

import { Button, Icons as IconsDS, Input } from '@clickmax/ui'
import { useCallback, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { debounce } from 'lodash'

import { PaginationStates, RadioGroup } from '@/components/molecules'
import FiltersMessagesDrawer from '../FiltersMessagesDrawer'
import { Icons, NewPopover } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { Drawers } from '@/constants'
import { getWorkflowType } from '@/utils/workflow'
import Link from 'next/link'
import { drawerActions } from '@/store/ducks/drawer'
import { cn } from '@/utils/classnames'

export default function MessageBody () {
  const tBody = useTranslations('Automations.Body')
  const tFilters = useTranslations('Automations.Filters')
  const tNotFound = useTranslations('Automations.NotFound')
  const tNotFoundFiltered = useTranslations('Automations.NotFoundFiltered')
  const { projectSlug } = useParams()

  const {
    workflow,
    workflowFilters,
    project: { allProjectList },
  } = useSnapshot(globalStore)

  const getWorkflowList = () => {
    const projectInfo = allProjectList.data?.find(data => projectSlug === data.slug)
    const { page, perPage, order, name, category } = workflowFilters.filters

    const params = {
      projectId: projectInfo?.id,
      page,
      perPage,
      modes: ['template'],
      name,
      ...(category ? { category } : {}),
    }

    if (order) {
      const orderData = orders?.find(item => item.id === order)

      params.orderBy = orderData.orderBy
      params.orderByMode = orderData.orderByMode
    }

    globalActions.workflow.listAll(params)
  }

  useEffect(() => {
    globalActions.workflowFilters.reset()
  }, [])

  useEffect(() => {
    if (projectSlug && allProjectList?.data.length > 0) {
      globalActions.workflowFilters.setPagination('page', 1)
      getWorkflowList()
    }
  }, [workflowFilters.filters.name, workflowFilters.filters.order, workflowFilters.filters.modes, workflowFilters.filters.category])

  useEffect(() => {
    getWorkflowList()
  }, [workflowFilters.filters.page, workflowFilters.filters.perPage,])

  function applyDrawerFilters (filters) {
    globalActions.workflowFilters.setCategory(filters.category)
  }

  function cleanDrawerFilters () {
    globalActions.workflowFilters.setModes([])
    globalActions.workflowFilters.setCategory(null)
  }

  const debouncedSave = useCallback(
    debounce((value) => {
      globalActions.workflowFilters.setName(value)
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

  const isEmptyState = workflow.listAll?.length === 0 && globalActions.workflowFilters.stateIsEqual()
  const isEmptyStateFiltered = workflow.listAll?.length === 0 && !globalActions.workflowFilters.stateIsEqual()

  return (
    <div className='w-full'>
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
              placeholder={tFilters('nameTemplateLabel')}
              className='border border-[#d7dde6] border-l-0 rounded-l-none !shadow-none !ring-0'
            />
          </div>

          <Button
            type='button'
            className={'flex h-10 w-auto py-[10px] px-[14px] items-center justify-center gap-2 rounded-[32px] border border-gray-300 bg-white shadow-box-shadow'}
            onClick={() => drawerActions.open({ id: Drawers.TEMPLATES_FILTERS })}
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
                value={workflowFilters.filters.order}
                onChange={value => globalActions.workflowFilters.setOrder(value)}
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
              {tNotFound('titleTemplate')}
            </span>
            <span className="text-center text-heading text-base font-semibold leading-tight">
              {tNotFound('description')}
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
          <div className='w-full flex flex-wrap gap-5'>
            {workflow.listAll.data.map((flow, index) => (
              <div key={index} className='w-full max-w-[304px] min-h-[340px] bg-white rounded-2xl p-6 flex flex-col justify-between'>
                <div className='w-full flex flex-col gap-4'>
                  <div className='w-full flex gap-[14px]'>
                    {flow.startStep
                      ? getWorkflowType(flow.startStep)
                      : <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">{tBody('noConfigured')}</span>
                    }
                  </div>
                  <p className='text-lg font-semibold text-black-base'>{flow.name}</p>
                </div>
                <div className='w-full flex flex-col gap-7 items-start'>
                  <p className='text-sm font-normal text-gray-500'>
                    {flow.goal.length === 0 ? tBody('noDescription') : flow.goal}
                  </p>
                  <button className="rounded-full bg-white text-black px-10 py-3 flex items-center justify-center border-2 border-black">
                    <Link href={`/projects/${projectSlug}/automations/${flow.id}/editor`} className='text-xs font-medium text-black'>
                      {tBody('editLabel')}
                    </Link>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <PaginationStates
            page={workflowFilters.filters.page}
            perPage={workflowFilters.filters.perPage}
            onChangePage={page =>
              globalActions.workflowFilters.setPagination('page', page)
            }
            onChangePerPage={perPage =>
              globalActions.workflowFilters.setPagination('perPage', perPage)
            }
            limitPages={workflow.listAll.meta.pages}
            limitItems={workflow.listAll.meta.itens}
          />
        </>
      )}

      <FiltersMessagesDrawer
        applyFilters={applyDrawerFilters}
        cleanFilters={cleanDrawerFilters}
      />
    </div>
  )
}
