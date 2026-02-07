'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, Icons as IconsDS, Input, Label, Spinner } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { cn } from '@/utils/classnames'
import { ArchiveIcon, Icons, Tooltip } from '@/components/atoms'
import { useCopyToClipboard, useErrors } from '@/hooks'

export default function EditFileDrawer () {
  const t = useTranslations('ProjectSetting.Assets.DetailsDrawer')
  const t2 = useTranslations('ProjectSetting.Assets')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const [name, setName] = useState()
  const [altName, setAltName] = useState()

  const {
    assets: { edit },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  useEffect(() => {
    if (id === 'EDIT_ASSET' && info) {
      setName(info.name ?? '')
      setAltName(info.alt ?? '')
    }
  }, [id])

  const onSubmit = async () => {
    const { isSuccess, error } = await globalActions.assets.edit({
      id: info.id,
      payload: {
        name,
        alt: altName,
      }
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <Sheet
      open={id === Drawers.EDIT_ASSET}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col h-full pr-12'>
        <SheetHeader>
          <SheetTitle>
            <div className="flex items-center gap-2 pb-10">
              <p className='text-black-base text-[22px] leading-[120%] font-semibold'>{t('title')}</p>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className='flex flex-col gap-10'>
          <div className='flex flex-col gap-y-2'>
            <div className='flex items-center justify-center rounded-2xl mb-4 w-[426px] h-[194px] bg-gray-100'>
              {info?.type === 'image'
                ? (
                <img src={info?.path} alt='preview' width={426} height={194} className='rounded-2xl w-[426px] h-[194px] object-cover' />
                  )
                : (
                <ArchiveIcon type={info?.type} variant="large" />
                  )}
            </div>

            <div className='flex w-full gap-1 items-center h-[34px]'>
              <p className='flex w-full max-w-[120px] text-gray-600 text-xs'>{t('link')}</p>
              <button className='w-full flex justify-between gap-6 h-[34px] max-w-[276px] items-center px-4 bg-[#F0F2F8] rounded-full'>
                <p className='text-primary-800 max-w-[200px] truncate text-sm font-medium'>{info?.path}</p>
                <Tooltip
                  message={t('copy')}
                  side="bottom"
                  open={openTooltip[0]}
                >
                  <IconsDS.Copy className="stroke-primary-800 cursor-pointer" onClick={() =>
                    handleTooltipCopy(info?.path)
                  } />
                </Tooltip>
              </button>
            </div>
            <div className="bg-gray-100 h-px w-full" />

            <div className='flex w-full gap-1 items-center h-[34px]'>
              <p className='flex w-full max-w-[120px] text-gray-600 text-xs'>{t('type')}</p>
              <div className='flex w-full text-black-base text-sm font-semibold truncate'>{t2(info?.type)}</div>
            </div>
            <div className="bg-gray-100 h-px w-full" />

            <div className='flex w-full gap-1 items-center h-[34px]'>
              <p className='flex w-full max-w-[120px] text-gray-600 text-xs'>{t('size')}</p>
              <div className='flex w-full text-black-base text-sm font-semibold'>{info?.size}</div>
            </div>
            <div className="bg-gray-100 h-px w-full" />

            <div className='flex w-full gap-1 items-center h-[34px]'>
              <p className='flex w-full max-w-[120px] text-gray-600 text-xs'>{t('createdAt')}</p>
              <div className='flex w-full text-black-base text-sm font-semibold'>{info?.addedAt}</div>
            </div>
            <div className="bg-gray-100 h-px w-full" />

            <div className='flex w-full gap-1 items-center h-[34px]'>
              <p className='flex w-full max-w-[120px] text-gray-600 text-xs'>{t('location')}</p>
              <button
                className='flex px-4 gap-x-4 items-center bg-gray-100 rounded-full h-[34px]'
                // TODO: Bug quando um drawer abre um modal, após fechar ambos, a página perde a interatividade.
                // onClick={() => {
                //   handleClose()
                //   modalActions.open({
                //     id: Modals.MOVE_ASSET,
                //     info: { ...info },
                //   })
                // }}
              >
                <span className='flex text-black-base text-[12px]'>{info?.folderName ?? '-'}</span>
                <Icons.FolderArrow width={18} height={18} className='w-[18px] h-[18px]' />
              </button>
            </div>
            <div className="bg-gray-100 h-px w-full" />

            {/* Desing - Verificar aplicação */}
            {/* <div className='flex w-full gap-1 items-center h-[34px]'>
              <p className='flex w-full max-w-[120px] text-gray-600 text-xs'>{t('associated')}</p>
              <div className='flex w-full text-black-base text-sm font-semibold'>info.</div>
            </div> */}

          </div>

          <div className="flex flex-col w-full gap-y-6">
            <div className="flex flex-col w-full gap-y-4">
              <Label htmlFor="name" className='font-medium text-sm text-black-base'>
                {t('name')}
              </Label>

              <Input.Field
                id="name"
                value={name}
                placeholder={t('name')}
                onChange={e => setName(e.target.value)}
              />
            </div>
            <div className="flex flex-col w-full gap-y-4">

              <Label htmlFor="alt" className='font-medium text-sm text-black-base'>
                {t('altText')}
              </Label>
              <Input.Field
                id="alt"
                value={altName}
                placeholder={t('altTextPlaceholder')}
                onChange={e => setAltName(e.target.value)}
              />
              <p className='text-[12px] text-gray-600'>
                {t('altTextDescription')}
              </p>
            </div>
          </div>
        </div>

        <div className='flex flex-col items-center gap-4 mt-auto pt-9'>
          <Button
            size='large'
            className={cn('w-full min-w-[286px]', {
              'hover:bg-gray-100': edit.isLoading
            })}
            disabled={edit.isLoading}
            onClick={() => onSubmit()}>
            {edit.isLoading ? <Spinner className="w-5 h-5" /> : t('save')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
