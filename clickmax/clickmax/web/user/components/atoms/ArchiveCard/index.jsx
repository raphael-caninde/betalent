import { cn } from '@/utils/classnames'
import Icons from '../Icons'
import { cloneElement } from 'react'
import { Dropdown, Icons as IconsDS } from '@clickmax/ui'
import { modalActions } from '@/store/ducks/modal'
import { Drawers, Modals } from '@/constants'
import { useTranslations } from 'next-intl'

export function ArchiveIcon ({ type = 'file', variant = 'small' }) {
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
    typeArchive[type].icon,
    propsIcons[variant]
  )

  return (
    <div
      className={cn(
        'flex justify-center items-center',
        customWrapperStyles[variant],
        typeArchive[type].color
      )}
    >
      {iconWithProps}
    </div>
  )
}

export function ArchiveCard ({ type, title, item, preview, className }) {
  const t = useTranslations('ProjectSetting.Assets')

  return (
    <div className={cn('group flex flex-col min-w-[304px] max-w-[304px] rounded-2xl bg-white px-6 pb-3 pt-6 gap-6 hover:border-4 hover:border-solid hover:px-5 hover:pb-2 hover:pt-5 overflow-hidden hover:border-gray-200', className)}>
      <div className="flex relative w-full gap-4 items-center">
        <ArchiveIcon type={type} />
        <p className="w-full max-w-[180px] text-lg font-semibold truncate">
          {title}
        </p>
        <Dropdown.Root>
          <Dropdown.Trigger>
            <button type="button" className="w-5 ml-auto">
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
              className="rounded-2xl min-w-[270px] z-[200] p-0 gap-0"
            >
              <Dropdown.Item>
                <button
                  onClick={() =>
                    modalActions.open({
                      id: Drawers.EDIT_ASSET,
                      info: { ...item },
                    })
                  }
                  className="w-full flex px-5 py-[18px] gap-6"
                >
                  <IconsDS.Edit
                    width={20}
                    height={20}
                    className="stroke-black-base"
                  />
                  <span className="text-sm leading-[150%] font-medium">
                    {t('edit')}
                  </span>
                </button>
              </Dropdown.Item>
              <Dropdown.Item>
                <a
                  href={item?.path}
                  download={item?.name}
                  className="w-full flex px-5 py-[18px] gap-6 hover:bg-gray-100 rounded-2xl"
                >
                  <Icons.Download width={20} height={20} stroke='#363940' />
                  <span className="text-sm leading-[150%] font-medium">
                    {t('delete')}
                  </span>
                </a>
              </Dropdown.Item>
              <Dropdown.Item>
                <button
                  onClick={() =>
                    modalActions.open({ id: Modals.MOVE_ASSET, info: { ...item } })
                  }
                  className="w-full flex px-5 py-[18px] gap-6"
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
                  className="w-full flex px-5 py-[18px] gap-6"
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
      <div className="flex w-[256px] h-[256px] items-center justify-center rounded-2xl bg-gray-100">
        {preview && type === 'image'
          ? (
          <img alt={title} src={preview} className='h-[256px] max-w-[256px] object-cover rounded-2xl' />
            )
          : (
          <ArchiveIcon type={type} variant="large" />
            )}
      </div>
    </div>
  )
}

export function PreviewCard ({ type, title, item, preview }) {
  const t = useTranslations('ProjectSetting.Assets')

  return (
    <div className="group flex flex-col min-w-[217px] max-w-[217px] rounded-2xl bg-white p-6 gap-6 hover:p-5 overflow-hidden hover:border-4 hover:border-solid hover:border-gray-200">
      <div className="flex relative w-full gap-4 items-center">
        <ArchiveIcon type={type} />
        <p className="w-full max-w-[94px] text-lg font-semibold truncate">
          {title}
        </p>
        <Dropdown.Root>
          <Dropdown.Trigger>
            <button type="button" className="w-5 ml-auto">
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
                  onClick={() =>
                    modalActions.open({
                      id: Drawers.EDIT_ASSET,
                      info: { ...item },
                    })
                  }
                  className="w-full flex px-5 py-[18px] gap-6 hover:bg-gray-100 rounded-2xl"
                >
                  <IconsDS.Edit
                    width={20}
                    height={20}
                    className="stroke-black-base"
                  />
                  <span className="text-sm leading-[150%] font-medium">
                    {t('edit')}
                  </span>
                </button>
              </Dropdown.Item>
              <Dropdown.Item>
                <a
                  href={item?.path}
                  download={item?.name}
                  className="w-full flex px-5 py-[18px] gap-6 hover:bg-gray-100 rounded-2xl"
                >
                  <Icons.Download width={20} height={20} stroke='#363940' />
                  <span className="text-sm leading-[150%] font-medium">
                    {t('delete')}
                  </span>
                </a>
              </Dropdown.Item>
              <Dropdown.Item>
                <button
                  onClick={() =>
                    modalActions.open({ id: Modals.MOVE_ASSET, info: { ...item } })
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
      <div className="flex w-[172px] h-[172px] items-center justify-center rounded-2xl bg-gray-100">
        {preview && type === 'image'
          ? (
          <img alt={title} src={preview} className='h-[172px] max-w-[172px] object-cover rounded-2xl' />
            )
          : (
          <ArchiveIcon type={type} variant="medium" />
            )}
      </div>
    </div>
  )
}

export function SelectCard ({ type, title, preview, selected, ...props }) {
  return (
    <div {...props} className={cn('group cursor-pointer flex flex-col min-w-[217px] max-w-[217px] rounded-2xl bg-white px-6 pb-3 pt-6 gap-5 overflow-hidden', selected ? 'border-4 border-solid px-5 pb-2 pt-5 border-primary-600' : 'hover:border-4 hover:border-solid hover:px-5 hover:pb-2 hover:pt-5')}>
      <div className="flex relative w-full gap-4 items-center">
        <ArchiveIcon type={type} />
        <p className="w-full max-w-[180px] text-lg font-semibold truncate">
          {title}
        </p>
      </div>
      <div className="flex w-[172px] h-[172px] items-center justify-center rounded-2xl bg-gray-100">
        {preview && type === 'image'
          ? (
          <img alt={title} src={preview} className='h-[172px] max-w-[172px] object-cover rounded-2xl' />
            )
          : (
          <ArchiveIcon type={type} variant="large" />
            )}
      </div>
    </div>
  )
}
