import { Dropdown, Icons as IconsDS } from '@clickmax/ui'
import { cloneElement } from 'react'
import { useTranslation } from 'react-i18next'
import type { Assets } from '@/services/editor/editor-contracts'
import { cn } from '@/shared/lib/classnames'
import { openEditAssetDrawer } from '@/store/drawers/open-drawers'
import { openDeleteAssetModal, openMoveAssetModal } from '@/store/modals/open-modals'
import Icons from '../icons'

export function ArchiveIcon({ type = 'file', variant = 'small' }) {
  const propsIcons = {
    small: { width: 14, height: 14 },
    medium: { width: 36, height: 36 },
    large: { width: 52, height: 52 },
  }

  const customWrapperStyles = {
    small: 'w-[22px] max-w-[22px] h-[22px] rounded-[4px]',
    medium: 'w-[56px] max-w-[56px] h-[56px] rounded-lg',
    large: 'w-[80px] max-w-[80px] h-[80px] rounded-xl',
  }

  const typeArchive = {
    video: { icon: <Icons.Film stroke="white" />, color: 'bg-[#FF6964]' },
    file: { icon: <Icons.PaperClip stroke="white" />, color: 'bg-[#7094F2]' },
    audio: { icon: <Icons.Audio stroke="white" />, color: 'bg-[#4457FF]' },
    image: { icon: <Icons.Image stroke="white" />, color: 'bg-[#66B94C]' },
    code: { icon: <Icons.Code2 />, color: 'bg-[#61666D]' },
    zip: { icon: <Icons.Zip />, color: 'bg-[#520BAF]' },
  }

  const iconWithProps = cloneElement(
    typeArchive[type as keyof typeof typeArchive].icon,
    propsIcons[variant as keyof typeof propsIcons],
  )

  return (
    <div
      className={cn(
        'flex items-center justify-center',
        customWrapperStyles[variant as keyof typeof customWrapperStyles],
        typeArchive[type as keyof typeof typeArchive].color,
      )}
    >
      {iconWithProps}
    </div>
  )
}

interface ArchiveCardProps {
  type: string
  title: string
  item: Assets
  preview?: string
  className?: string
}

export function ArchiveCard({ type, title, item, preview, className }: ArchiveCardProps) {
  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets', { returnObjects: true })

  return (
    <div
      className={cn(
        'group flex min-w-[304px] max-w-[304px] flex-col gap-6 overflow-hidden rounded-2xl bg-white px-6 pt-6 pb-3 hover:border-4 hover:border-gray-200 hover:border-solid hover:px-5 hover:pt-5 hover:pb-2',
        className,
      )}
    >
      <div className="relative flex w-full items-center gap-4">
        <ArchiveIcon type={type} />
        <p className="w-full max-w-[180px] truncate font-semibold text-lg">{title}</p>
        <Dropdown.Root>
          <Dropdown.Trigger>
            <button type="button" className="ml-auto w-5">
              <Icons.Dots stroke="#7A8696" className="hidden group-hover:flex" />
            </button>
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content
              sideOffset={10}
              align={'center'}
              className="z-[200] min-w-[270px] gap-0 rounded-2xl p-0"
            >
              <Dropdown.Item>
                <button
                  type="button"
                  onClick={() => void openEditAssetDrawer({ item })}
                  className="flex w-full gap-6 px-5 py-[18px] hover:bg-gray-100"
                >
                  <IconsDS.Edit width={20} height={20} className="stroke-black-base" />
                  <span className="font-medium text-sm leading-[150%]">{t.edit}</span>
                </button>
              </Dropdown.Item>
              <Dropdown.Item>
                <a
                  href={item?.path}
                  download={item?.name}
                  target="_blank"
                  className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                  rel="noreferrer"
                >
                  <Icons.Download width={20} height={20} stroke="#363940" />
                  <span className="font-medium text-sm leading-[150%]">{t.download}</span>
                </a>
              </Dropdown.Item>
              <Dropdown.Item>
                <button
                  type="button"
                  onClick={() => void openMoveAssetModal({ item })}
                  className="flex w-full gap-6 px-5 py-[18px] hover:bg-gray-100"
                >
                  <Icons.FolderArrow width={20} height={20} />
                  <span className="font-medium text-sm leading-[150%]">{t.move}</span>
                </button>
              </Dropdown.Item>
              <Dropdown.Item>
                <button
                  type="button"
                  onClick={() => void openDeleteAssetModal({ item })}
                  className="flex w-full gap-6 px-5 py-[18px] hover:bg-gray-100"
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
      <div className="flex h-[256px] w-[256px] items-center justify-center rounded-2xl bg-gray-100">
        {preview && type === 'image' ? (
          <img
            alt={title}
            src={preview}
            className="h-[256px] max-w-[256px] rounded-2xl object-contain"
          />
        ) : (
          <ArchiveIcon type={type} variant="large" />
        )}
      </div>
    </div>
  )
}

interface PreviewCardProps {
  type: string
  title: string
  item: Assets
  preview?: string
}

export function PreviewCard({ type, title, item, preview }: PreviewCardProps) {
  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets', { returnObjects: true })

  return (
    <div className="group flex min-w-[217px] max-w-[217px] flex-col gap-6 overflow-hidden rounded-2xl bg-white p-6 hover:border-4 hover:border-gray-200 hover:border-solid hover:p-5">
      <div className="relative flex w-full items-center gap-4">
        <ArchiveIcon type={type} />
        <p className="w-full max-w-[94px] truncate font-semibold text-lg">{title}</p>
        <Dropdown.Root>
          <Dropdown.Trigger>
            <button type="button" className="ml-auto w-5">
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
                  onClick={() => void openEditAssetDrawer({ item })}
                  className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                >
                  <IconsDS.Edit width={20} height={20} className="stroke-black-base" />
                  <span className="font-medium text-sm leading-[150%]">{t.edit}</span>
                </button>
              </Dropdown.Item>
              <Dropdown.Item>
                <a
                  href={item?.path}
                  download={item?.name}
                  target="_blank"
                  className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                  rel="noreferrer"
                >
                  <Icons.Download width={20} height={20} stroke="#363940" />
                  <span className="font-medium text-sm leading-[150%]">{t.download}</span>
                </a>
              </Dropdown.Item>
              <Dropdown.Item>
                <button
                  type="button"
                  onClick={() => void openMoveAssetModal({ item })}
                  className="flex w-full gap-6 rounded-2xl px-5 py-[18px] hover:bg-gray-100"
                >
                  <Icons.FolderArrow width={20} height={20} />
                  <span className="font-medium text-sm leading-[150%]">{t.move}</span>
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
                  <span className="font-medium text-sm leading-[150%]">{t.delete}</span>
                </button>
              </Dropdown.Item>
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
      </div>
      <div className="flex h-[172px] w-[172px] items-center justify-center rounded-2xl bg-gray-100">
        {preview && type === 'image' ? (
          <img
            alt={title}
            src={preview}
            className="h-[172px] max-w-[172px] rounded-2xl object-contain"
          />
        ) : (
          <ArchiveIcon type={type} variant="medium" />
        )}
      </div>
    </div>
  )
}

interface SelectCardProps {
  type: string
  title: string
  preview?: string
  selected?: boolean
  onClick?: () => void
}

export function SelectCard({ type, title, preview, selected, ...props }: SelectCardProps) {
  return (
    <div
      {...props}
      className={cn(
        'group flex min-w-[217px] max-w-[217px] cursor-pointer flex-col gap-5 overflow-hidden rounded-2xl bg-white px-6 pt-6 pb-3',
        selected
          ? 'border-4 border-[#D4FF00] border-solid px-5 pt-5 pb-2'
          : 'hover:border-4 hover:border-solid hover:px-5 hover:pt-5 hover:pb-2',
      )}
    >
      <div className="relative flex w-full items-center gap-4">
        <ArchiveIcon type={type} />
        <p className="w-full max-w-[180px] truncate font-semibold text-lg">{title}</p>
      </div>
      <div className="flex h-[172px] w-[172px] items-center justify-center rounded-2xl bg-gray-100">
        {preview && type === 'image' ? (
          <img
            alt={title}
            src={preview}
            className="h-[172px] max-w-[172px] rounded-2xl object-contain"
          />
        ) : (
          <ArchiveIcon type={type} variant="large" />
        )}
      </div>
    </div>
  )
}
