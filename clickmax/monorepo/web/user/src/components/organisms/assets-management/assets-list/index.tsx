import { Button, Dropdown, DropdownItem, Icons as IconsDS, Input, Skeleton } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArchiveCard, ArchiveIcon } from '@/components/atoms/archive-card'
import Checkbox from '@/components/atoms/checkbox'
import Icons from '@/components/atoms/icons'
import PopoverPortal from '@/components/atoms/popover-portal'
import PaginationStates from '@/components/molecules/pagination-states'
import RadioGroup from '@/components/molecules/radio-group'
import useRouterHook from '@/hook/use-router'
import type { ProjectSummary } from '@/services/editor/editor-contracts'
import {
  useListAllAssetsQuery,
  useShowProjectAssetsQuery,
} from '@/services/editor/use-editor-query'
import { openPreviewAssetDrawer } from '@/store/drawers/open-drawers'
import { openDeleteAssetModal, openMoveAssetModal } from '@/store/modals/open-modals'
import UploadAsset from '../upload-asset'

export default function AssetsList() {
  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets', { returnObjects: true })
  const t2 = translations('ProjectSetting.Assets.Filters', {
    returnObjects: true,
  })

  const { folderId, projectId } = useRouterHook()

  const metaTypes = ['video', 'file', 'audio', 'image', 'code', 'zip']

  const [viewList, setViewList] = useState(false)
  const [order, setOrder] = useState<string>('RECENT')
  const [type, setType] = useState(metaTypes)
  const [searchText, setSearchText] = useState<string>()
  const [page, setPage] = useState('1')
  const [perPage, setPerPage] = useState('10')

  const [dataCountAssets, setDataCountAssets] = useState<ProjectSummary>()

  const { data: listAllAssets, isPending: isPendingListAllAssets } = useListAllAssetsQuery({
    projectId,
    page,
    perPage,
    folderId,
    type,
    order,
    searchText,
  })

  const { data: showInfoAssets, isPending: isPendingShowInfoAssets } = useShowProjectAssetsQuery({
    id: projectId,
  })

  useEffect(() => {
    const countAssets = folderId
      ? showInfoAssets?.folders.find((item) => item.id === folderId)
      : showInfoAssets?.project
    setDataCountAssets(countAssets)
  }, [showInfoAssets, folderId])

  const orderList = [
    {
      id: 'RECENT',
      title: t2.recent,
    },
    {
      id: 'ASC',
      title: t2.nameAscending,
    },
    {
      id: 'DESC',
      title: t2.nameDescending,
    },
  ]

  return (
    <>
      {isPendingListAllAssets && isPendingShowInfoAssets ? (
        <Skeleton className="min-h-[336px] w-full max-w-[1258px] rounded-2xl" />
      ) : (
        <>
          <div className="flex w-full gap-x-8 px-6">
            <PopoverPortal
              customBoxItemsClass="max-h-none rounded-2xl"
              customPopoverClass="rounded-2xl"
              closeAfterClick={false}
              options={
                <div className="flex w-full flex-col rounded-2xl">
                  {metaTypes.map((typeItem) => (
                    <Checkbox
                      key={typeItem}
                      checked={type.includes(typeItem)}
                      containerClass="flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl"
                      onCheckedChange={() => {
                        setType((prevTypes) =>
                          prevTypes.includes(typeItem)
                            ? prevTypes.filter((item) => item !== typeItem)
                            : [...prevTypes, typeItem],
                        )
                      }}
                      label={
                        <div className="item-center flex w-full min-w-[160px] max-w-[160px] text-center">
                          <span className="text-center font-medium text-black-base text-sm leading-[150%]">
                            {t[typeItem as keyof typeof t] as string}
                          </span>
                          <span className="ml-auto rounded-md border border-gray-300 px-[6px] py-[2px] font-medium text-black-base text-sm leading-[150%]">
                            {dataCountAssets &&
                              (dataCountAssets[typeItem as keyof typeof dataCountAssets] ?? 0)}
                          </span>
                        </div>
                      }
                    />
                  ))}
                </div>
              }
            >
              <Button
                variant="outlined"
                className="flex max-h-[36px] min-w-[217px] items-center justify-center gap-2"
              >
                {t.Filters.all}
                <Icons.ChevronDown width={8} height={4} stroke="#7A8696" />
              </Button>
            </PopoverPortal>

            <div className="h-[40px] w-[2px] bg-gray-300" />

            <div className="flex max-h-[36px] w-full min-w-[387px] gap-4 rounded-2xl border border-gray-200 bg-white px-[14px] py-[10px]">
              <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none bg-white p-0">
                <Icons.Search width={20} height={20} className="stroke-black-base" />
              </Input.Adornment>
              <Input.Field
                className="min-h-[14px] rounded-l-none p-0 shadow-none ring-0"
                placeholder={t.Filters.searchBar}
                id="searchText"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value)
                }}
              />
            </div>

            <Button
              variant="outlined"
              className="flex max-h-[36px] items-center gap-2"
              onClick={() => setViewList(!viewList)}
            >
              {viewList ? (
                <>
                  <Icons.Dashboard width={16} height={16} stroke="#323232" />
                  <p>{t.grade}</p>
                </>
              ) : (
                <>
                  <Icons.ListIcon />
                  <p>{t.list}</p>
                </>
              )}
            </Button>

            <Dropdown.Root>
              <Dropdown.Trigger>
                <Button variant="outlined" className="flex max-h-[36px] items-center gap-2">
                  <Icons.DoubleArrows />
                  <p>{t.Filters.order}</p>
                </Button>
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content
                  sideOffset={10}
                  align={'center'}
                  className="z-30 min-w-[270px] gap-0 rounded-2xl p-0"
                >
                  <DropdownItem>
                    <RadioGroup
                      optionClass="gap-2 flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl cursor-pointer"
                      itemsClass="items-center justify-center"
                      textClass="!text-sm leading-[150%] font-medium text-black-base"
                      itens={orderList}
                      value={order}
                      onChange={(newOrder) => {
                        setOrder(newOrder as string)
                      }}
                      className="w-full gap-0"
                    />
                  </DropdownItem>
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>

          <div className="flex w-full flex-wrap gap-x-5 gap-y-8">
            <UploadAsset projectId={projectId || ''} viewList={viewList} />
            {listAllAssets &&
              listAllAssets.data?.length > 0 &&
              listAllAssets.data.map((item) =>
                viewList ? (
                  <div
                    key={item?.id}
                    className="flex h-[78px] w-full items-center justify-between rounded-2xl bg-white px-6 hover:border-4 hover:border-gray-200 hover:border-solid hover:px-5"
                  >
                    <div className="flex w-full max-w-[55%] gap-3">
                      <ArchiveIcon type={item?.type} />
                      <p>{item?.name}</p>
                    </div>
                    <div className="flex w-full max-w-[45%] gap-5">
                      <div className="flex w-full max-w-[100px] flex-col items-center text-center">
                        <p className="font-semibold text-[9px] text-gray-700 uppercase">{t.type}</p>
                        <p className="text-gray-700 text-xs">
                          {t[item?.type as keyof typeof t] as string}
                        </p>
                      </div>
                      <div className="flex w-max min-w-[86px] flex-col items-center border-gray-300 border-x px-5 text-center">
                        <p className="font-semibold text-[9px] text-gray-700 uppercase">{t.size}</p>
                        <p className="text-gray-700 text-xs">{item?.size}</p>
                      </div>
                      <div className="flex w-full min-w-[100px] max-w-[100px] flex-col items-center text-center">
                        <p className="font-semibold text-[9px] text-gray-700 uppercase">
                          {t.createdAt}
                        </p>
                        <p className="text-gray-700 text-xs">{item?.addedAt}</p>
                      </div>
                      <div className="flex w-full max-w-[202px] justify-end gap-6">
                        <Button
                          variant="outlined"
                          onClick={() => openPreviewAssetDrawer({ item })}
                          className="flex max-h-[30px] min-w-[114px] items-center justify-center"
                        >
                          {t.edit}
                        </Button>

                        <Dropdown.Root>
                          <Dropdown.Trigger>
                            <button type="button" className="ml-auto flex w-5">
                              <Icons.Dots stroke="#7A8696" />
                            </button>
                          </Dropdown.Trigger>
                          <Dropdown.Portal>
                            <Dropdown.Content
                              sideOffset={10}
                              align={'end'}
                              className="z-30 min-w-[270px] gap-0 rounded-2xl p-0"
                            >
                              <Dropdown.Item>
                                <button
                                  type="button"
                                  onClick={() => void openMoveAssetModal({ item })}
                                  className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                                >
                                  <Icons.FolderArrow width={20} height={20} />
                                  <span className="font-medium text-sm leading-[150%]">
                                    {t.move}
                                  </span>
                                </button>
                              </Dropdown.Item>
                              <Dropdown.Item>
                                <button
                                  type="button"
                                  onClick={() => void openDeleteAssetModal({ item })}
                                  className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                                >
                                  <IconsDS.Dump
                                    width={20}
                                    height={20}
                                    className="fill-black-base stroke-black-base"
                                  />
                                  <span className="font-medium text-sm leading-[150%]">
                                    {t.delete}
                                  </span>
                                </button>
                              </Dropdown.Item>
                            </Dropdown.Content>
                          </Dropdown.Portal>
                        </Dropdown.Root>
                      </div>
                    </div>
                  </div>
                ) : (
                  <ArchiveCard
                    item={item}
                    type={item?.type}
                    title={item?.name}
                    preview={item?.path}
                    key={item?.id}
                  />
                ),
              )}
          </div>
          {listAllAssets && listAllAssets.data?.length > 0 && (
            <PaginationStates
              page={Number(page)}
              perPage={Number(perPage)}
              onChangePage={(pages) => setPage(pages.toString())}
              onChangePerPage={(perPages) => setPerPage(perPages.toString())}
              limitPages={listAllAssets.meta.countPages}
            />
          )}
        </>
      )}
    </>
  )
}
