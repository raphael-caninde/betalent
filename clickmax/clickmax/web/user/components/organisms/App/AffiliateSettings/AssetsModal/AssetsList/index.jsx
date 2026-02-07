'use client'

import { useTranslations } from 'next-intl'
import {
  Button,
  Dropdown,
  DropdownItem,
  Input,
  Skeleton,
} from '@clickmax/ui'
import { useEffect, useState } from 'react'
import {
  Checkbox,
  Icons,
} from '@/components/atoms'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { assetsActions } from '@/store/ducks/assets'
import UploadAsset from '../../../AssetsManagement/UploadAsset'
import { SelectCard } from '@/components/atoms/ArchiveCard'
import { RadioGroup } from '@/components/molecules'

export default function AssetsList ({ projectId, folderId, selectedAssetsIds, setSelectedAssetsIds }) {
  const t = useTranslations('ProjectSetting.Assets')
  const t2 = useTranslations('ProjectSetting.Assets.Filters')

  const metaTypes = ['video', 'file', 'audio', 'image', 'code', 'zip']

  const [order, setOrder] = useState('')
  const [type, setType] = useState(metaTypes)
  const [searchText, setSearchText] = useState('')

  const {
    assets: {
      listAll,
      refetch
    },
  } = useSnapshot(globalStore)

  const handleAllAssets = async () => {
    if (projectId) {
      assetsActions.listAll({
        projectId,
        page: 1,
        perPage: 1000,
        folderId,
        type,
        order,
        searchText,
      })
    }
  }

  useEffect(() => {
    if (refetch) {
      handleAllAssets()
    }
  }, [refetch])

  useEffect(() => {
    handleAllAssets()
  }, [order, type, searchText])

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
      {listAll.firstLoading
        ? (
          <>
            <Skeleton className="w-full min-h-[336px] rounded-2xl max-w-[1258px]" />
          </>
          )
        : (
          <>
            <div className="flex w-full gap-x-8">
              <Dropdown.Root>
                <Dropdown.Trigger>
                  <Button
                    variant="outlined"
                    className="flex items-center justify-center gap-2 max-h-[36px] min-w-[217px]"
                  >
                    {t('Filters.all')}
                    <Icons.ChevronDown width={8} height={4} stroke="#7A8696" />
                  </Button>
                </Dropdown.Trigger>
                <Dropdown.Portal>
                  <Dropdown.Content
                    sideOffset={10}
                    align={'end'}
                    className="rounded-2xl min-w-[270px] z-[200] p-0 gap-0"
                  >
                    <div className='flex w-full flex-col rounded-2xl'>
                      {metaTypes.map((typeItem, index) => (
                        <Dropdown.Item key={index}>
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
                              </div>
                            }
                          />
                        </Dropdown.Item>
                      ))}
                    </div>
                  </Dropdown.Content>
                </Dropdown.Portal>
              </Dropdown.Root>

              <div className="bg-gray-300 h-[40px] w-[2px]" />

              <div className="w-full min-w-[271px] flex gap-4 max-h-[36px] bg-white border border-gray-200 rounded-2xl py-[10px] px-[14px]">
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
                    className="rounded-2xl min-w-[270px] z-[200] p-0 gap-0"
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

            <p className='text-sm font-semibold text-gray-900 py-6'>{t('uploadDescription')}</p>

            <div className="flex flex-wrap w-full gap-5 max-h-[325px] overflow-auto">
              <UploadAsset projectId={projectId || ''} selectedFolderId={folderId} className='sm:min-w-[217px] sm:max-w-[217px] h-[256px]' />
              {listAll.data && listAll.data.length > 0 && listAll.data.map(item =>
                <SelectCard
                  key={item?.id}
                  item={item}
                  type={item?.type}
                  title={item?.name}
                  url={item?.path}
                  preview={item?.path}
                  selected={selectedAssetsIds.includes(item.id)}
                  onClick={() => {
                    setSelectedAssetsIds(prevSelected =>
                      prevSelected.includes(item.id)
                        ? prevSelected.filter(id => id !== item.id)
                        : [...prevSelected, item.id]
                    )
                  }}
                />

              )}
            </div>
          </>
          )}
    </>
  )
}
