'use client'

import { Icons, TooltipContent, Tooltip, TooltipIcon } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import CreateUserModal from '../CreateUserModal'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'
import { Table, PaginationStates } from '@/components/molecules'
import { Input, Icons as IconsUi } from '@clickmax/ui'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { useParams } from 'next/navigation'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'

export default function Body () {
  const t = useTranslations('UsersListMembersArea')
  const { membersAreaId } = useParams()
  const { membersArea: { members, refetch } } = useSnapshot(globalStore)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  useEffect(() => {
    membersAreaActions.getMembers(membersAreaId, {
      search,
      page,
      rowsPerPage,
    })
  }, [refetch, search, page, rowsPerPage])

  const columns = [
    {
      column: t('columns.name'),
    },
    {
      column: t('columns.membersArea'),
    },
    {
      column: t('columns.productsEnrolled'),
    },
    {
      column: '',
    },
  ]

  const options = members?.data?.students?.length > 0
    ? members?.data?.students?.map((student) => {
      const detailsOption = {
        icon: (
        <TooltipIcon title={t('details')}>
          <IconsUi.EyeVisible
            width={20}
            height={20}
            className="stroke-primary-800 pointer-events-none"
          />
        </TooltipIcon>
        ),
        name: t('details'),
        link: `/members-area/${membersAreaId}/users-list/${student.id}/history`,
      }

      return [detailsOption].filter(Boolean)
    })
    : []

  const rows = members?.data?.students?.length > 0
    ? members?.data?.students.map((student) => {
      return [
        {
          item: (
          <div className="w-full min-w-[212px]">
            <p className="text-primary-ultra text-sm font-medium max-w-[300px] truncate">
              {student?.name}
            </p>
          </div>
          ),
        },
        {
          item: (
          <div className="w-full min-w-[212px]">
            {student?.memberAreas?.slice(0, 2).map((area, index) => (
              <p key={index} className="max-w-[300px] truncate text-black-base">{area.name}</p>
            ))}
            {student?.memberAreas?.length > 2 && (
             <Tooltip message={
              student?.memberAreas?.slice(2).map(area => area.name).join(', ')
             }>
              <p className="max-w-[300px] truncate text-primary-ultra cursor-pointer">+{student?.memberAreas?.length - 2} {t('others')}</p>
             </Tooltip>
            )}
          </div>
          ),
        },
        {
          item: (
            <div className="w-full min-w-[212px]">
            {student?.memberAreas?.flatMap(area => area.coursesEnrolled)
              ?.slice(0, 2)
              ?.map((course, index) => (
                <p key={index} className="max-w-[300px] truncate text-black-base">{course.name}</p>
              ))}
            {student?.memberAreas?.flatMap(area => area.coursesEnrolled)?.length > 2 && (
              <Tooltip
                message={student?.memberAreas
                  ?.flatMap(area => area.coursesEnrolled)
                  ?.slice(2)
                  ?.map(course => course.name)
                  ?.join(', ')}
              >
                <p className="max-w-[300px] truncate text-primary-ultra cursor-pointer">
                  +{student?.memberAreas?.flatMap(area => area.coursesEnrolled).length - 2} {t('others')}
                </p>
              </Tooltip>
            )}
          </div>
          ),
        },
        {
          item: (
            <div className='min-w-[212px]'>
            <TooltipContent
              className='min-w-[250px]'
              showContent={student?.memberAreas?.flatMap(area => area.coursesEnrolled)?.length > 2}
              content={
                <div>
                  {student?.memberAreas
                    ?.flatMap(area => area.coursesEnrolled)
                    ?.slice(2)
                    ?.map((product, index) => (
                      <div key={index} className="flex mb-2">
                        <div className="flex items-center justify-center w-full gap-2">
                          <p className='text-black-base text-sm'>{product.name}</p>
                          <div className="flex-1 bg-gray-300 h-2 rounded-full">
                            <div
                              className={`${
                                product.progress === '100%'
                                  ? 'bg-blue-900'
                                  : 'bg-green-500'
                              } h-2 rounded-full`}
                              style={{ width: product.progress || '0%' }}
                            ></div>
                          </div>
                          <p className="mr-2 ml-2 text-black-base text-sm">
                            {product.progress || '0%'}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              }
            >
              <div>
                {student?.memberAreas
                  ?.flatMap(area => area.coursesEnrolled)
                  ?.slice(0, 2)
                  ?.map((product, index) => (
                    <div key={index} className="flex mb-2">
                      <div className="flex items-center justify-center w-full">
                        <div className="flex-1 bg-gray-300 h-2 rounded-full">
                          <div
                            className={`${
                              product.progress === '100%'
                                ? 'bg-blue-900'
                                : 'bg-green-500'
                            } h-2 rounded-full`}
                            style={{ width: product.progress || '0%' }}
                          ></div>
                        </div>
                        <p className="mr-2 ml-2 text-black-base">{product.progress || '0%'}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </TooltipContent>
          </div>
          ),
        },
      ]
    })
    : []

  return (
    <>
      <div className="bg-white rounded-2xl mt-10 p-5 mx-4">
        <div className="flex flex-col w-full">
          <div className="flex justify-between py-2">
            <div className="flex justify-between gap-3 items-center">
              <p className="font-semibold">Seus Clientes</p>
              <button className="px-2 py-1 rounded-lg border border-gray-300 bg-white">
              {members?.data?.pagination?.total || 0} {
                members?.data?.pagination?.total !== 1 ? t('results') : t('result')
              }
              </button>
            </div>
            <div className="flex gap-2 self-end">
              <button onClick={() => modalActions.open({ id: Modals.MEMBERS_AREA_CREATE_USER })} className="rounded-full py-2 px-6 text-[13px]" style={{
                border: '1px solid #B7C2D2'
              }}>{ t('createUsers') }</button>

            </div>
          </div>
          <p className="text-sm">{ t('filterClients') }</p>
          <hr className="my-4" />
          <div className="flex items-center justify-end w-full">
            <div className="flex items-center justify-end gap-4">
            <div className="min-w-[400px] flex gap-4 max-h-[40px] border border-gray-200 rounded-full py-[10px] px-[14px]">
              <Input.Adornment className="rounded-r-none border-none p-0 bg-white">
                <Icons.Search width={20} height={20} className="stroke-black-base"/>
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
          </div>
          <hr className="my-4" />
         {
          members?.data?.students?.length > 0 &&
           <div>
              <Table columns={columns} rows={rows} options={options} />
              <PaginationStates
                page={page}
                perPage={rowsPerPage}
                onChangePage={page => setPage(page)}
                onChangePerPage={rowsPerPage => setRowsPerPage(rowsPerPage)}
                limitPages={members?.data?.pagination?.totalPages}
                limitItems={members?.data?.pagination?.total} />
            </div>
          }
        </div>
      </div>
      <CreateUserModal />
    </>
  )
}
