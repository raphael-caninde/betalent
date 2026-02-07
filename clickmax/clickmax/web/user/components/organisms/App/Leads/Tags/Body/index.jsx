'use client'

import { Skeleton, TooltipIcon } from '@/components/atoms'
import { useFormatter, useTranslations } from 'next-intl'
import { CreateTagsDrawer, ElevioModal } from '@/components/molecules'
import Table from '../Table'
import { Drawers, ElevioCategories, Modals } from '@/constants'
import { Button, Icons } from '@clickmax/ui'

import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useEffect } from 'react'
import { Chip } from '@/components/atoms/Chip'

export default function Body () {
  const t = useTranslations('Tags.Body')

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const { tags } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.tags.resetFilter()
  }, [])

  useEffect(() => {
    if (tags.refetch) globalActions.tags.list(tags.filter)
  }, [tags.refetch])

  const rows = tags.list.data?.map(tag => [
    {
      item: (
        <div className="w-full min-w-[212px]">
          <p className="text-text-darker text-sm font-medium max-w-[300px] truncate">
            {tag.name}
          </p>
        </div>
      ),
    },
    // {
    //   item: <p className="min-w-[212px]">{tag.leads}</p>,
    // },
    { item: <Chip badgeColor={`#${tag.color}`}>#{ tag.color}</Chip> },
    {
      item: (
        <p className="min-w-[212px]">
          {formatter.dateTime(new Date(tag.createdAt), {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
          })}
        </p>
      ),
    },
  ])

  const options = tags.list.data?.map((tag) => {
    const duplicateOption = {
      icon: (
        <TooltipIcon title={t('duplicate')}>
          <Icons.Copy
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('duplicate'),
      payload: {
        id: Modals.DUPLICATE_TAG,
        info: {
          name: tag.name,
          id: tag.id,
        },
      },
    }

    const deleteOption = {
      icon: (
        <TooltipIcon title={t('delete')}>
          <Icons.Delete
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('delete'),
      payload: {
        id: Modals.DELETE_TAG,
        info: {
          id: tag.id,
        },
      },
      divide: true,
    }

    return [duplicateOption, deleteOption].filter(Boolean)
  })

  return (
    <>
      <CreateTagsDrawer />

      {tags.list.firstLoading && (
        <>
          <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
        </>
      )}

      {!tags.list.firstLoading && tags.list.data && (
        <div className="mt-8 rounded-xl">
          {tags.list.data.length > 0 &&
            <div className="w-full flex items-center justify-between py-5 px-6 bg-white border-b border-gray-200">
              <p className="text-lg flex items-center font-semibold text-black-base leading-none">
                {t('createdTags')}
                <span className="text-xs font-medium text-black-base ml-2 px-[6px] py-[2px] rounded-md border border-gray-200">
                  {rows?.length}{' '}{rows?.length > 1 ? t('selectTags') : t('selectTags2')}
                </span>
              </p>
              <Button
                className="min-w-[180px] font-semibold text-sm leading-[120%] h-[40px]"
                onClick={() => modalActions.open({ id: Drawers.CREATE_TAGS })}
              >
                {t('createTag')}
              </Button>
            </div>
          }
          {/* Será usado */}
          {/* <div className='w-full flex justify-end py-5 px-6 bg-white border-y border-gray-200'>
            <div className="max-w-[400px] flex gap-2 border border-gray-400 rounded-[32px] py-[10px] px-[14px]">
            <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none p-0 bg-white">
            <Icons.Search width={20} height={20} />
            </Input.Adornment>
            <Input.Field
            className="rounded-l-none shadow-none ring-0 p-0"
            placeholder={t('search')}
            id="url"
              />
            </div>
          </div> */}

            <Table rows={rows} options={options} />
        </div>
      )}

      {rows?.length > 0 && (
        <ElevioModal category="Leads" categoryId={ElevioCategories.LEADS} />
      )}
    </>
  )
}
