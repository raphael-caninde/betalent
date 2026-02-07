'use client'

import { useTranslations } from 'next-intl'
import ExceededModal from '../../ExceededModal'
import {
  Dropdown,
  Icons as IconsDS,
  Skeleton,
} from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import {
  Icons,
} from '@/components/atoms'
import Link from 'next/link'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import CreateFolder from '../../AssetsManagement/AssetsModals/CreateFolder'
import EditFolder from '../../AssetsManagement/AssetsModals/EditFolder'
import MoveAsset from '../../AssetsManagement/AssetsModals/MoveAsset'
import EditFileDrawer from '../../AssetsManagement/AssetsModals/EditFileDrawer'
import DeleteFolder from '../../AssetsManagement/AssetsModals/DeleteFolder'
import DeleteAsset from '../../AssetsManagement/AssetsModals/DeleteAsset'
import { assetsActions } from '@/store/ducks/assets'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { projectActions } from '@/store/ducks/project'
import AssetsList from '../../AssetsManagement/Body/AssetsList'

export default function Body () {
  const t = useTranslations('ProjectSetting.Assets')

  const { projectSlug, folderId } = useParams()

  const [projectId, setProjectId] = useState()

  const {
    assets: {
      showFolder: { data, firstLoading },
    },
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (projectSlug && folderId) {
      const handleProjectId = async () => {
        const { response } = await projectActions.show({ projectSlug })

        if (response) {
          assetsActions.showFolder({ id: folderId })
          assetsActions.listAllFolders({ projectId: response?.id })
          assetsActions.listAll({ page: 1, perPage: 10, projectId: response?.id, folderId })
          setProjectId(response?.id)
        }
      }
      handleProjectId()
    }
  }, [projectSlug, folderId])

  return (
    <div className="w-full relative">
      {firstLoading
        ? (
      <Skeleton className="w-full min-h-[52px] my-4 rounded-2xl max-w-[356px]" />
          )
        : (
        <div className="flex pr-[22px] gap-2 items-center py-4">
        <Link
          className="flex min-w-min h-[52px] px-6 items-center justify-center text-2xl font-semibold leading-[140%] -tracking-[0.36px] hover:bg-gray-100 rounded-full"
          href={`/projects/${projectSlug}/assets`}
        >
          {t('title')}
        </Link>
        <Icons.ChevronDown
          width={8}
          height={18}
          className={cn('stroke-gray-500 -rotate-90')}
        />

        <Dropdown.Root>
          <Dropdown.Trigger>
            <button
              type="button"
              className="group flex items-center h-[52px] gap-2 px-6 hover:bg-gray-100 rounded-full"
            >
              <p className="text-2xl font-semibold leading-[140%] -tracking-[0.36px]">
                {data?.name}
              </p>
              <div type="button" className="w-5 ml-auto">
                <Icons.Dots
                  stroke="#7A8696"
                  className="hidden group-hover:flex"
                />
              </div>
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
                      id: Modals.EDIT_FOLDER,
                      info: { ...data, folderId },
                    })
                  }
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
                  onClick={() =>
                    modalActions.open({
                      id: Modals.DELETE_FOLDER,
                      info: { ...data },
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
          )}

      <div className="flex flex-col w-full gap-y-8">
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
