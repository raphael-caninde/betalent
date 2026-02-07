'use client'

import { useTranslations } from 'next-intl'
import {
  Button,
  Dropdown,
  Input,
  Skeleton,
  Icons as IconsDS,
  DropdownItem,
} from '@clickmax/ui'
import { useEffect, useState } from 'react'
import {
  ArchiveCard,
  ArchiveIcon,
  Checkbox,
  Icons,
  PopoverPortal,
} from '@/components/atoms'
import { modalActions } from '@/store/ducks/modal'
import { Drawers, Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { assetsActions } from '@/store/ducks/assets'
import UploadAsset from '../../UploadAsset'
import { useParams } from 'next/navigation'
import { PaginationStates, RadioGroup } from '@/components/molecules'

export default function AssetsList ({ projectId }) {
  const t = useTranslations('ProjectSetting.Assets')
  const t2 = useTranslations('ProjectSetting.Assets.Filters')

  const { folderId } = useParams()

  const metaTypes = ['video', 'file', 'audio', 'image', 'code', 'zip']

  const [viewList, setViewList] = useState(false)
  const [order, setOrder] = useState('')
  const [type, setType] = useState(metaTypes)
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const [dataCountAssets, setDataCountAssets] = useState()

  const {
    assets: {
      listAll,
      refetch,
      showInfoAssets
    },
  } = useSnapshot(globalStore)

  const handleAllAssets = async () => {
    if (projectId) {
      assetsActions.listAll({
        projectId,
        page,
        perPage,
        folderId,
        type,
        order,
        searchText,
      })
      assetsActions.showInfoAssets({ id: projectId })
    }
  }

  useEffect(() => {
    if (refetch) {
      handleAllAssets()
      if (projectId) {
        assetsActions.listRecentFiles({ page: 1, perPage: 10, projectId })
        assetsActions.showInfoAssets({ id: projectId })
      }
    }
  }, [refetch])

  useEffect(() => {
    handleAllAssets()
  }, [page, perPage, order, type, searchText])

  useEffect(() => {
    const countAssets = folderId
      ? showInfoAssets.data?.folders.find(item => item.id === folderId)
      : showInfoAssets.data?.project
    setDataCountAssets(countAssets)
  }, [showInfoAssets.data, folderId])

  const orderList = [
    {
      id: 'RECENT',
      title: t2('recent'),
    },
    {
      id: 'ASC',
      title: t2('nameAscending'),
    },
    {
      id: 'DESC',
      title: t2('nameDescending'),
    },
  ]

  return (
    <>
      {listAll.firstLoading && showInfoAssets.firstLoading
        ? (
        <>
          <Skeleton className="w-full min-h-[336px] rounded-2xl max-w-[1258px]" />
        </>
          )
        : (
        <>
            <div className="flex w-full gap-x-8 px-6">
              <PopoverPortal
                customBoxItemsClass='max-h-none rounded-2xl'
                customPopoverClass='rounded-2xl'
                closeAfterClick={false}
                options={
                  <div className='flex w-full flex-col rounded-2xl'>
                    {metaTypes.map((typeItem, index) => (
                      <Checkbox
                        key={index}
                        checked={type.includes(typeItem)}
                        containerClass='flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl'
                        onCheckedChange={() => {
                          setType(prevTypes =>
                            prevTypes.includes(typeItem)
                              ? prevTypes.filter(item => item !== typeItem)
                              : [...prevTypes, typeItem]
                          )
                        }}
                        label={
                          <div className='flex w-full item-center text-center min-w-[160px] max-w-[160px]'>
                            <span className="text-sm leading-[150%] text-center font-medium text-black-base">{t(typeItem)}</span>
                            <span className="text-sm leading-[150%] font-medium text-black-base border rounded-md px-[6px] py-[2px] border-gray-300 ml-auto">
                              { dataCountAssets && (dataCountAssets[typeItem] ?? 0) }
                            </span>
                          </div>
                        }
                      />
                    ))}
                  </div>}
              >
                <Button
                  variant="outlined"
                  className="flex items-center justify-center gap-2 max-h-[36px] min-w-[217px]"
                >
                  {t('Filters.all')}
                  <Icons.ChevronDown width={8} height={4} stroke="#7A8696" />
                </Button>
              </PopoverPortal>

              <div className="bg-gray-300 h-[40px] w-[2px]" />

              <div className="w-full min-w-[387px] flex gap-4 max-h-[36px] bg-white border border-gray-200 rounded-2xl py-[10px] px-[14px]">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none p-0 bg-white">
                  <Icons.Search
                    width={20}
                    height={20}
                    className="stroke-black-base"
                  />
                </Input.Adornment>
                <Input.Field
                  className="rounded-l-none shadow-none ring-0 p-0"
                  placeholder={t('Filters.searchBar')}
                  id="searchText"
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value)
                  }}
                />
              </div>

              <Button
                variant="outlined"
                className="flex items-center gap-2 max-h-[36px]"
                onClick={() => setViewList(!viewList)}
              >
                {viewList
                  ? (
                  <>
                    <Icons.Dashboard width={16} height={16} stroke="#323232" />
                    <p>{t('grade')}</p>
                  </>
                    )
                  : (
                  <>
                    <Icons.ListIcon />
                    <p>{t('list')}</p>
                  </>
                    )}
              </Button>

              <Dropdown.Root>
                <Dropdown.Trigger>
                  <Button
                    variant="outlined"
                    className="flex items-center gap-2 max-h-[36px]"
                  >
                    <Icons.DoubleArrows />
                    <p>{t('Filters.order')}</p>
                  </Button>
                </Dropdown.Trigger>
                <Dropdown.Portal>
                  <Dropdown.Content
                    sideOffset={10}
                    align={'center'}
                    className="rounded-2xl min-w-[270px] z-30 p-0 gap-0"
                  >
                    <DropdownItem>
                      <RadioGroup
                        optionClass="gap-2 flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl cursor-pointer"
                        itemsClass="items-center justify-center"
                        textClass="!text-sm leading-[150%] font-medium text-black-base"
                        itens={orderList}
                        value={order}
                        onChange={(order) => {
                          setOrder(order)
                        }}
                        className="w-full gap-0"
                      ></RadioGroup>
                    </DropdownItem>
                  </Dropdown.Content>
                </Dropdown.Portal>
              </Dropdown.Root>
            </div>

            <div className="flex flex-wrap w-full gap-x-5 gap-y-8">
              <UploadAsset projectId={projectId || ''} viewList={viewList} />
              {listAll.data && listAll.data.length > 0 && listAll.data.map(item =>
                viewList
                  ? (
                    <div
                      key={item?.id}
                      className="flex h-[78px] w-full px-6 hover:px-5 items-center justify-between bg-white rounded-2xl hover:border-4 hover:border-solid hover:border-gray-200"
                    >
                      <div className="flex w-full max-w-[55%] gap-3">
                        <ArchiveIcon type={item?.type} />
                        <p>{item?.name}</p>
                      </div>
                      <div className="flex w-full max-w-[45%] gap-5">
                        <div className="flex flex-col w-full max-w-[100px] text-center items-center">
                          <p className="text-[9px] font-semibold uppercase text-gray-700">
                            {t('type')}
                          </p>
                          <p className="text-xs text-gray-700">{t(item?.type)}</p>
                        </div>
                        <div className="flex flex-col w-max min-w-[86px] border-x px-5 border-gray-300 text-center items-center">
                          <p className="text-[9px] font-semibold uppercase text-gray-700">
                            {t('size')}
                          </p>
                          <p className="text-xs text-gray-700">{item?.size}</p>
                        </div>
                        <div className="flex flex-col w-full min-w-[100px] max-w-[100px] text-center items-center">
                          <p className="text-[9px] font-semibold uppercase text-gray-700">
                            {t('createdAt')}
                          </p>
                          <p className="text-xs text-gray-700">
                            {item?.addedAt}
                          </p>
                        </div>
                        <div className="flex w-full max-w-[202px] gap-6 justify-end">
                          <Button
                            variant="outlined"
                            onClick={() =>
                              modalActions.open({
                                id: Drawers.EDIT_ASSET,
                                info: { ...item, projectId },
                              })
                            }
                            className="flex max-h-[30px] items-center justify-center min-w-[114px]"
                          >
                            {t('edit')}
                          </Button>

                          <Dropdown.Root>
                            <Dropdown.Trigger>
                              <button
                                type="button"
                                className="flex w-5 ml-auto"
                              >
                                <Icons.Dots stroke="#7A8696" />
                              </button>
                            </Dropdown.Trigger>
                            <Dropdown.Portal>
                              <Dropdown.Content
                                sideOffset={10}
                                align={'end'}
                                className="rounded-2xl min-w-[270px] z-30 p-0 gap-0"
                              >
                                <Dropdown.Item>
                                  <button
                                    onClick={() =>
                                      modalActions.open({
                                        id: Modals.MOVE_ASSET,
                                        info: { ...item },
                                      })
                                    }
                                    className="w-full flex px-5 py-[18px] gap-6 hover:bg-gray-100 rounded-2xl"
                                  >
                                    <Icons.FolderArrow width={20} height={20} />
                                    <span className="text-sm leading-[150%] font-medium">
                                      {t('move')}
                                    </span>
                                  </button>
                                </Dropdown.Item>
                                <Dropdown.Item>
                                  <button
                                    onClick={() =>
                                      modalActions.open({
                                        id: Modals.DELETE_ASSET,
                                        info: { ...item },
                                      })
                                    }
                                    className="w-full flex px-5 py-[18px] gap-6 hover:bg-gray-100 rounded-2xl"
                                  >
                                    <IconsDS.Dump
                                      width={20}
                                      height={20}
                                      className="stroke-black-base fill-black-base"
                                    />
                                    <span className="text-sm leading-[150%] font-medium">
                                      {t('delete')}
                                    </span>
                                  </button>
                                </Dropdown.Item>
                              </Dropdown.Content>
                            </Dropdown.Portal>
                          </Dropdown.Root>
                        </div>
                      </div>
                    </div>
                    )
                  : (
                    <ArchiveCard
                      item={item}
                      type={item?.type}
                      title={item?.name}
                      url={item?.path}
                      preview={item?.path}
                      key={item?.id}
                    />
                    )
              )}
            </div>
            {listAll && listAll.data?.length > 0 && (
              <PaginationStates
                page={page}
                perPage={perPage}
                onChangePage={page => setPage(page)}
                onChangePerPage={perPage => setPerPage(perPage)}
                limitPages={listAll.meta.pages}
                limitItems={listAll.meta.items}
              />
            )}
        </>
          )}
    </>
  )
}
