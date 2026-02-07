import { Button, Dropdown, DropdownItem, Input, Skeleton } from '@clickmax/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SelectCard } from '@/components/atoms/archive-card'
import Checkbox from '@/components/atoms/checkbox'
import Icons from '@/components/atoms/icons'
import RadioGroup from '@/components/molecules/radio-group'
import UploadAsset from '@/components/organisms/assets-management/upload-asset'
import { useListAllAssetsQuery } from '@/services/editor/use-editor-query'

interface AssetsListProps {
  projectId: string
  folderId: string
  selectedAssetsIds: string[]
  setSelectedAssetsIds: React.Dispatch<React.SetStateAction<string[]>>
}

export default function AssetsList({
  projectId,
  folderId,
  selectedAssetsIds,
  setSelectedAssetsIds,
}: AssetsListProps) {
  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets', {
    returnObjects: true,
  })
  const t2 = translations('ProjectSetting.Assets.Filters', {
    returnObjects: true,
  })

  const metaTypes = ['video', 'file', 'audio', 'image', 'code', 'zip']

  const [order, setOrder] = useState('')
  const [type, setType] = useState(metaTypes)
  const [searchText, setSearchText] = useState('')

  const { data: listAllAssets, isPending: isPendingListAllAssets } = useListAllAssetsQuery({
    projectId,
    page: '1',
    perPage: '1000',
    folderId,
    type,
    order,
    searchText,
  })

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
      {isPendingListAllAssets ? (
        <Skeleton className="min-h-[336px] w-full max-w-[1258px] rounded-2xl" />
      ) : (
        <>
          <div className="flex w-full gap-x-8">
            <Dropdown.Root>
              <Dropdown.Trigger>
                <Button
                  variant="outlined"
                  className="flex max-h-[36px] min-w-[217px] items-center justify-center gap-2"
                >
                  {t.Filters.all}
                  <Icons.ChevronDown width={8} height={4} stroke="#7A8696" />
                </Button>
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content
                  sideOffset={10}
                  align={'end'}
                  className="z-[200] min-w-[270px] gap-0 rounded-2xl p-0"
                >
                  <div className="flex w-full flex-col rounded-2xl">
                    {metaTypes.map((typeItem) => (
                      <Dropdown.Item key={typeItem}>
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
                                {String(t[typeItem as keyof typeof t])}
                              </span>
                            </div>
                          }
                        />
                      </Dropdown.Item>
                    ))}
                  </div>
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>

            <div className="h-[40px] w-[2px] bg-gray-300" />

            <div className="flex max-h-[36px] w-full min-w-[271px] gap-4 rounded-2xl border border-gray-200 bg-white px-[14px] py-[10px]">
              <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none bg-white p-0">
                <Icons.Search width={20} height={20} className="stroke-black-base" />
              </Input.Adornment>
              <Input.Field
                className="min-h-max rounded-l-none p-0 shadow-none ring-0"
                placeholder={t.Filters.searchBar}
                id="searchText"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value)
                }}
              />
            </div>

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
                  className="z-[200] min-w-[270px] gap-0 rounded-2xl p-0"
                >
                  <DropdownItem>
                    <RadioGroup
                      optionClass="gap-2 flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl cursor-pointer"
                      itemsClass="items-center justify-center"
                      textClass="!text-sm leading-[150%] font-medium text-black-base"
                      itens={orderList}
                      value={order}
                      onChange={(order) => {
                        setOrder(String(order))
                      }}
                      className="w-full gap-0"
                    />
                  </DropdownItem>
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>

          <p className="py-6 font-semibold text-gray-900 text-sm">{t.uploadDescription}</p>

          <div className="flex max-h-[325px] w-full flex-wrap gap-5 overflow-auto">
            <UploadAsset
              viewList
              projectId={projectId || ''}
              selectedFolderId={folderId}
              className="h-[256px] sm:min-w-[217px] sm:max-w-[217px]"
            />
            {listAllAssets?.data &&
              listAllAssets?.data.length > 0 &&
              listAllAssets?.data.map((item) => (
                <SelectCard
                  key={item?.id}
                  type={item?.type}
                  title={item?.name}
                  preview={item?.path}
                  selected={selectedAssetsIds.includes(item.id)}
                  onClick={() => {
                    setSelectedAssetsIds((prevSelected: string[]) =>
                      prevSelected.includes(item.id)
                        ? prevSelected.filter((id) => id !== item.id)
                        : [...prevSelected, item.id],
                    )
                  }}
                />
              ))}
          </div>
        </>
      )}
    </>
  )
}
