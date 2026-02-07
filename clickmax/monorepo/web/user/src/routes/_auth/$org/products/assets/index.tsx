import { Dropdown, Icons as IconsDS, Skeleton } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { PreviewCard } from '@/components/atoms/archive-card'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import AssetsList from '@/components/organisms/assets-management/assets-list'
import useRouterHook from '@/hook/use-router'
import { useListAllAssetsQuery, useListAllFoldersQuery } from '@/services/editor/use-editor-query'
import {
  openCreateFolderModal,
  openDeleteFolderModal,
  openEditFolderModal,
} from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/products/assets/')({
  component: Assets,
})

function Assets() {
  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets', { returnObjects: true })

  const { orgSlug, projectId } = useRouterHook()

  const { data: listAllFolders, isPending: isPendingListAllFolders } = useListAllFoldersQuery({
    projectId,
  })

  const { data: listAllAssets, isPending: isPendingListAllAssets } = useListAllAssetsQuery({
    page: '1',
    perPage: '10',
    projectId,
  })

  return (
    <LayoutContainer title={t.title}>
      <div className="relative w-full">
        <div className="flex flex-col pr-[22px]">
          <div className="flex w-full flex-col gap-y-6">
            {isPendingListAllAssets ? (
              <Skeleton className="min-h-[330px] w-full max-w-[1258px] rounded-2xl" />
            ) : (
              <div className="flex w-full flex-col gap-y-6">
                <p className="-tracking-[0.36px] px-6 font-semibold text-2xl leading-[140%]">
                  {t.subtitle}
                </p>
                <div className="flex w-full gap-x-5 gap-y-4 overflow-auto">
                  {listAllAssets &&
                    listAllAssets.data.length > 0 &&
                    listAllAssets.data
                      .slice(0, 5)
                      .map((item) => (
                        <PreviewCard
                          item={item}
                          type={item?.type}
                          title={item?.name}
                          preview={item?.path}
                          key={item?.id}
                        />
                      ))}
                </div>
              </div>
            )}
          </div>
          <div className="my-[49px] h-px w-full bg-gray-300" />
        </div>
        <div className="flex flex-col pr-[22px]">
          <div className="flex w-full flex-col gap-y-6">
            {isPendingListAllFolders ? (
              <Skeleton className="min-h-[286px] w-full max-w-[1258px] rounded-2xl" />
            ) : (
              <>
                <p className="-tracking-[0.36px] px-6 font-semibold text-2xl leading-[140%]">
                  {t.folders}
                </p>
                <div className="flex w-full flex-wrap gap-x-5 gap-y-4 px-6">
                  {listAllFolders &&
                    listAllFolders?.length > 0 &&
                    listAllFolders
                      .filter((item) => !item?.isGlobal)
                      .map((item) => (
                        <div
                          key={item?.id}
                          className="group relative flex w-full min-w-[283px] max-w-[283px] items-center justify-between rounded-2xl border border-gray-400 border-dashed bg-[#F8F9FA] hover:border-4 hover:border-gray-200 hover:border-solid hover:bg-[#F0F2F8] hover:bg-opacity-40"
                        >
                          <Link
                            className="flex max-h-[104px] w-full items-center gap-x-6 py-6 pl-6 group-hover:py-[21px] group-hover:pl-[21px]"
                            to={`/${orgSlug}/products/assets/${item?.id}`}
                          >
                            <Icons.Folder
                              width={64}
                              height={56}
                              stroke="#B7C2D2"
                              className="flex min-w-[64px]"
                            />
                            <div className="flex w-full">
                              <p className="text -tracking-[0.36px] w-full max-w-[129px] truncate font-semibold text-black-base text-lg leading-[140%]">
                                {item?.name}
                              </p>
                            </div>
                          </Link>
                          <Dropdown.Root>
                            <Dropdown.Trigger>
                              <button
                                type="button"
                                className="mr-6 max-h-[104px] w-5 max-w-5 py-6 group-hover:mr-[21px] group-hover:py-[21px]"
                              >
                                <Icons.Dots stroke="#7A8696" className="hidden group-hover:flex" />
                              </button>
                            </Dropdown.Trigger>
                            <Dropdown.Portal>
                              <Dropdown.Content
                                sideOffset={10}
                                align={'center'}
                                className="z-30 min-w-[270px] gap-0 rounded-2xl p-0"
                              >
                                <Dropdown.Item>
                                  <button
                                    type="button"
                                    onClick={() => void openEditFolderModal({ item })}
                                    className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                                  >
                                    <Icons.FolderArrow width={20} height={20} />
                                    <span className="font-medium text-sm leading-[150%]">
                                      {t.edit}
                                    </span>
                                  </button>
                                </Dropdown.Item>
                                <Dropdown.Item>
                                  <button
                                    type="button"
                                    onClick={() => void openDeleteFolderModal({ item })}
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
                      ))}
                  <button
                    type="button"
                    onClick={() => void openCreateFolderModal(projectId)}
                    className="group flex min-h-[106px] w-full min-w-[283px] max-w-[283px] items-center gap-x-6 rounded-2xl border border-gray-400 border-dashed bg-[#F8F9FA] p-6 hover:border-4 hover:border-gray-200 hover:border-solid hover:bg-[#F0F2F8] hover:bg-opacity-40 hover:p-[21px]"
                  >
                    <Icons.Plus2 stroke="#7A8696" className="opacity-40 group-hover:opacity-100" />
                    <p className="-tracking-[0.36px] w-full max-w-[208px] truncate font-semibold text-gray-400 text-lg leading-[140%] group-hover:text-gray-500">
                      {t.newFolder}
                    </p>
                  </button>
                </div>
              </>
            )}
          </div>
          <div className="my-[49px] h-px w-full bg-gray-300" />
        </div>

        <div className="flex w-full flex-col gap-y-8">
          <p className="-tracking-[0.36px] px-6 font-semibold text-2xl leading-[140%]">
            {t.titleArchives}
          </p>
          <AssetsList />
        </div>
      </div>
    </LayoutContainer>
  )
}
