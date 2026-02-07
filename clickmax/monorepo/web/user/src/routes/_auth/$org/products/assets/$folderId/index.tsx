import { Dropdown, Icons as IconsDS, Skeleton } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import AssetsList from '@/components/organisms/assets-management/assets-list'
import useRouterHook from '@/hook/use-router'
import { useShowFolderQuery } from '@/services/editor/use-editor-query'
import { openDeleteFolderModal, openEditFolderModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/products/assets/$folderId/')({
  component: Folder,
})
function Folder() {
  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets', { returnObjects: true })

  const { orgSlug, folderId } = useRouterHook()

  const { data, isPending } = useShowFolderQuery(folderId)

  return (
    <LayoutContainer title={data?.name}>
      <div className="relative w-full">
        {isPending || !data ? (
          <Skeleton className="my-4 min-h-[52px] w-full max-w-[356px] rounded-2xl" />
        ) : (
          <div className="flex items-center gap-2 py-4 pr-[22px]">
            <Link
              className="-tracking-[0.36px] flex h-[52px] min-w-min items-center justify-center rounded-full px-6 font-semibold text-2xl leading-[140%] hover:bg-gray-100"
              to={`/${orgSlug}/products/assets`}
            >
              {t.title}
            </Link>
            <Icons.ChevronDown width={8} height={18} className="-rotate-90 stroke-gray-500" />

            <Dropdown.Root>
              <Dropdown.Trigger>
                <button
                  type="button"
                  className="group flex h-[52px] items-center gap-2 rounded-full px-6 hover:bg-gray-100"
                >
                  <p className="-tracking-[0.36px] font-semibold text-2xl leading-[140%]">
                    {data?.name}
                  </p>
                  <div className="ml-auto w-5">
                    <Icons.Dots stroke="#7A8696" className="hidden group-hover:flex" />
                  </div>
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
                      onClick={() => void openEditFolderModal({ item: data })}
                      className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                    >
                      <Icons.FolderArrow width={20} height={20} />
                      <span className="font-medium text-sm leading-[150%]">{t.edit}</span>
                    </button>
                  </Dropdown.Item>
                  <Dropdown.Item>
                    <button
                      type="button"
                      onClick={() => void openDeleteFolderModal({ item: data })}
                      className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                    >
                      <IconsDS.Dump
                        width={20}
                        height={20}
                        className="fill-black-base stroke-black-base"
                      />
                      <span className="font-medium text-sm leading-[150%]">{t.delete}</span>
                    </button>
                  </Dropdown.Item>
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>
        )}

        <div className="flex w-full flex-col gap-y-8">
          <AssetsList />
        </div>
      </div>
    </LayoutContainer>
  )
}
