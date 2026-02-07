'use client'

import { useTranslations } from 'next-intl'
import ExceededModal from '../../ExceededModal'
import {
  Dropdown,
  Skeleton,
  Icons as IconsDS,
} from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import {
  Icons,
  PreviewCard,
} from '@/components/atoms'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { assetsActions } from '@/store/ducks/assets'
import CreateFolder from '../AssetsModals/CreateFolder'
import EditFolder from '../AssetsModals/EditFolder'
import MoveAsset from '../AssetsModals/MoveAsset'
import EditFileDrawer from '../AssetsModals/EditFileDrawer'
import DeleteFolder from '../AssetsModals/DeleteFolder'
import DeleteAsset from '../AssetsModals/DeleteAsset'
import { projectActions } from '@/store/ducks/project'
import Link from 'next/link'
import AssetsList from './AssetsList'

export default function Body () {
  const t = useTranslations('ProjectSetting.Assets')

  const { projectSlug } = useParams()

  const [projectId, setProjectId] = useState()

  const {
    assets: {
      listAllFolders,
      listAll,
      listRecentFiles
    },
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (projectSlug) {
      const handleProjectId = async () => {
        const { response } = await projectActions.show({ projectSlug })

        if (response) {
          assetsActions.listAllFolders({ projectId: response?.id })
          assetsActions.listAll({ page: 1, perPage: 10, projectId: response?.id })
          assetsActions.showInfoAssets({ id: response?.id })
          setProjectId(response?.id)
        }
      }
      handleProjectId()
    }
  }, [projectSlug])

  return (
    <div className="w-full relative">
      <div className="flex flex-col pr-[22px]">
        <div className="flex flex-col gap-y-6 w-full">
          {listAll.firstLoading
            ? (
            <Skeleton className="w-full min-h-[330px] rounded-2xl max-w-[1258px]" />
              )
            : (
            <div className="flex flex-col gap-y-6 w-full">
              <p className="text-2xl font-semibold leading-[140%] -tracking-[0.36px] px-6">
                {t('subtitle')}
              </p>
              <div className="flex w-full gap-x-5 gap-y-4 overflow-auto">
                {listRecentFiles.data &&
                  listRecentFiles.data.length > 0 &&
                  listRecentFiles.data.slice(0, 5).map(item => (
                    <PreviewCard
                      item={item}
                      type={item?.type}
                      title={item?.name}
                      url={item?.path}
                      preview={item?.path}
                      key={item?.id}
                    />
                  ))}
              </div>
            </div>
              )}
        </div>
        <div className="w-full bg-gray-300 h-px my-[49px]" />
      </div>
      <div className="flex flex-col pr-[22px]">
        <div className="flex flex-col gap-y-6 w-full">
          {listAllFolders?.firstLoading
            ? (
            <Skeleton className="w-full min-h-[286px] rounded-2xl max-w-[1258px]" />
              )
            : (
            <>
              <p className="text-2xl font-semibold leading-[140%] -tracking-[0.36px] px-6">
                {t('folders')}
              </p>
              <div className="flex w-full flex-wrap gap-x-5 gap-y-4 px-6">
                {listAllFolders.data &&
                  listAllFolders.data.length > 0 &&
                  listAllFolders.data
                    .filter(item => !item?.isGlobal)
                    .map(item => (
                      <div key={item?.id} className="group flex relative w-full min-w-[283px] max-w-[283px] items-center justify-between border border-dashed border-gray-400 bg-[#F8F9FA] rounded-2xl hover:border-4 hover:border-solid hover:border-gray-200 hover:bg-[#F0F2F8] hover:bg-opacity-40">
                        <Link
                          className="flex w-full max-h-[104px] items-center pl-6 group-hover:pl-[21px] gap-x-6 py-6 group-hover:py-[21px]"
                          href={`/projects/${projectSlug}/assets/${item?.id}/folder`}
                        >
                          <Icons.Folder
                            width={64}
                            height={56}
                            stroke="#B7C2D2"
                            className="flex min-w-[64px]"
                          />
                          <div className="flex w-full">
                            <p className="w-full text text-lg font-semibold text-black-base leading-[140%] -tracking-[0.36px] truncate max-w-[129px]">
                              {item?.name}
                            </p>
                          </div>
                        </Link>
                        <Dropdown.Root>
                          <Dropdown.Trigger>
                            <button
                              type="button"
                              className="max-w-5 max-h-[104px] w-5 mr-6 group-hover:mr-[21px] py-6 group-hover:py-[21px]"
                            >
                              <Icons.Dots
                                stroke="#7A8696"
                                className="hidden group-hover:flex"
                              />
                            </button>
                          </Dropdown.Trigger>
                          <Dropdown.Portal>
                            <Dropdown.Content
                              sideOffset={10}
                              align={'center'}
                              className="rounded-2xl min-w-[270px] z-30 p-0 gap-0"
                            >
                              <Dropdown.Item>
                                <button
                                  onClick={() => {
                                    modalActions.open({
                                      id: Modals.EDIT_FOLDER,
                                      info: { ...item, projectId },
                                    })
                                  }}
                                  className="w-full flex px-5 py-[18px] gap-6 hover:bg-gray-100 rounded-2xl"
                                >
                                  <Icons.FolderArrow width={20} height={20} />
                                  <span className="text-sm leading-[150%] font-medium">
                                    {t('edit')}
                                  </span>
                                </button>
                              </Dropdown.Item>
                              <Dropdown.Item>
                                <button
                                  onClick={() => {
                                    modalActions.open({
                                      id: Modals.DELETE_FOLDER,
                                      info: { ...item },
                                    })
                                  }}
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
                    ))}
                <button
                  onClick={() =>
                    modalActions.open({
                      id: Modals.CREATE_FOLDER,
                      info: { projectId },
                    })
                  }
                  className="group flex p-6 hover:p-[21px] min-h-[106px] w-full min-w-[283px] max-w-[283px] gap-x-6 items-center border border-dashed border-gray-400 bg-[#F8F9FA] rounded-2xl hover:border-4 hover:border-solid hover:border-gray-200 hover:bg-[#F0F2F8] hover:bg-opacity-40"
                >
                  <Icons.Plus2
                    stroke="#7A8696"
                    className="opacity-40 group-hover:opacity-100"
                  />
                  <p className="w-full text-lg font-semibold text-gray-400 group-hover:text-gray-500 leading-[140%] -tracking-[0.36px] max-w-[208px] truncate">
                    {t('newFolder')}
                  </p>
                </button>
              </div>
            </>
              )}
        </div>
        <div className="w-full bg-gray-300 h-px my-[49px]" />
      </div>

      <div className="flex flex-col w-full gap-y-8">
        <p className="text-2xl px-6 font-semibold leading-[140%] -tracking-[0.36px]">
          {t('titleArchives')}
        </p>
        <AssetsList projectId={projectId} />
      </div>

      <ExceededModal />
      <CreateFolder />
      <EditFolder />
      <MoveAsset />
      <EditFileDrawer />
      <DeleteFolder />
      <DeleteAsset />
    </div>
  )
}
