'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { Label, Button, Input } from '@clickmax/ui'
import { useTranslations, useFormatter } from 'next-intl'
import { useSnapshot } from 'valtio'
import { useParams } from 'next/navigation'
import { globalStore } from '@/store'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { Table, PaginationStates } from '@/components/molecules'
import { cn } from '@/utils/classnames'
import { useEffect, useState } from 'react'
import EditUserModal from '../EditUserModal'
import AddCourseModal from '../AddCourseModal'
import { Icons } from '@/components/atoms'
export default function Body () {
  const t = useTranslations('UsersHistory')
  const { membersArea: { membersHistory, refetch, membersCourses } } = useSnapshot(globalStore)
  const { membersAreaId, clientId } = useParams()

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  useEffect(() => {
    membersAreaActions.getMembersHistory(membersAreaId, clientId)
  }, [refetch])

  useEffect(() => {
    membersAreaActions.getMembersCourses(membersAreaId, clientId, {
      search,
      page,
      rowsPerPage,
    })
  }, [refetch, search, page, rowsPerPage])

  const name = `${membersHistory?.data?.firstName} ${membersHistory?.data?.lastName}`

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const badge = {
    active: {
      color: 'bg-[#B3FF53]',
      labelColor: 'text-[#1D0092]',
      text: t('active'),
    },
    canceled: {
      color: 'bg-gray-200',
      labelColor: 'text-gray-700',
      text: t('canceled'),
    },
  }

  const columns = [
    {
      column: t('columns.name'),

    },
    {
      column: t('columns.progress'),
    },
    {
      column: t('columns.status'),
    },
  ]

  const rows = membersCourses?.data?.length > 0
    ? membersCourses?.data?.map((product) => {
      return [
        {
          item: (
          <div className="w-full min-w-[190px]">
            <p className="text-black-base text-sm font-medium max-w-[300px] truncate">
              {product?.name}
            </p>
          </div>
          ),
        },
        {
          item: (
          <div className='min-w-[168px]'>
                <div className="flex mb-2">
                <div className="flex items-center justify-center w-full">
                  <div className="flex-1 bg-gray-300 h-2 rounded-full">
                    <div
                      className={cn(
                        'h-2 rounded-full',
                        product?.progress === '100%' ? 'bg-blue-900' : 'bg-green-500'
                      )}
                      style={{ width: product?.progress || '0%' }}
                    ></div>
                  </div>
                  <p className="mr-2 ml-2 text-black-base">{product?.progress || '0%'}</p>
                </div>
              </div>
          </div>
          ),
        },
        {
          item: <div className={cn('rounded-full w-fit px-4 py-0.5', badge?.[product?.status]?.color)}>
            <p className={cn('text-[9px] font-semibold', badge?.[product?.status]?.labelColor)}>{badge?.[product?.status]?.text}</p>
        </div>,
        },
      ]
    })
    : []

  return (
    <div className='w-full flex gap-6'>
      <div className='cm-box min-w-[392px] flex flex-col gap-6'>
        <div className='flex justify-between items-center'>
          <p className='text-lg font-semibold text-black-base'>{t('clientInfo')}</p>
          {/* <button type='button' onClick={() => modalActions.open({ id: Modals.MEMBERS_AREA_EDIT_USER, info: { id: clientId } })}>
            <p className='text-[13px] font-semibold text-primary-ultra'>{t('edit')}</p>
          </button> */}
        </div>
        <hr />
        <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>{t('name')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{name || '-'}  </p>
        </div>
        <hr />
        <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>{t('email')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{membersHistory?.data?.email || '-'}</p>
        </div>
        <hr />
        <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>{t('phone')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{membersHistory?.data?.phone || '-'}</p>
        </div>
        <hr />
        <div>
          <Label className='text-xs font-medium text-gray-500'>{t('birthDate')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{
            formatter.dateTime(new Date(membersHistory?.data?.birthDate), {
              year: 'numeric',
              month: 'numeric',
              day: 'numeric',
            })
            }</p>
        </div>
        <hr />
        <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>{t('address')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{membersHistory?.data?.address || '-'}</p>
        </div>
        {/* <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>Resetar senha</Label>
          <p className='text-sm font-medium text-[#1D0092] truncate max-w-[340px]'>Enviar nova senha para o e-mail</p>
        </div> */}
      </div>
      <div className='w-full flex flex-col gap-6 min-w-[812px]'>
        <div className='flex flex-col gap-6 bg-white w-full px-6 pt-6 rounded-lg'>
          <div className='w-full flex justify-between items-center'>
            <div className='flex items-center gap-2'>
            <p className='text-lg font-semibold text-black-base'>{t('courses')}</p>
            <div className='border border-[#D0D5DD] rounded-[6px] px-2 py-1'>
                <p className='text-[#344054] text-[12px] font-medium'>{membersCourses?.pagination?.total || 0} {membersCourses?.pagination?.total === 1 ? t('result') : t('results')}</p>
            </div>
            </div>
            <Button variant='outlined' className='min-w-[166px]' onClick={() => modalActions.open({ id: Modals.MEMBERS_AREA_ADD_COURSE })}>
                {t('addCourse')}
            </Button>
          </div>
          <hr />
          <div className='flex w-full justify-end'>
          <div className="min-w-[400px] flex gap-4 max-h-[40px] border border-gray-200 rounded-full py-[10px] px-[14px]">
            <Input.Adornment className="rounded-r-none border-none p-0 bg-white">
              <Icons.Search width={20} height={20} className="stroke-black-base" />
            </Input.Adornment>
            <Input.Field
              className="shadow-none ring-0 p-0 rounded-full"
              placeholder={t('inputSearch')}
              onChange={(e) => {
                setSearch(e.target.value)
              }}
            />
          </div>
          </div>
          {membersCourses?.data?.length > 0 &&
          <div>
              <hr />
              <Table columns={columns} rows={rows} />
            </div>}
        </div>
        <div className='-mt-3'>
          <PaginationStates
            page={page}
            perPage={rowsPerPage}
            onChangePage={page => setPage(page)}
            onChangePerPage={rowsPerPage => setRowsPerPage(rowsPerPage)}
            limitPages={membersCourses?.pagination?.totalPages}
            limitItems={membersCourses?.pagination?.total}
          />
        </div>
      </div>
      <EditUserModal />
      <AddCourseModal />
    </div>
  )
}
