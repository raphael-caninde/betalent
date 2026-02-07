'use client'

import { Switch, TextArea } from '@/components/atoms'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

import { globalActions, globalStore } from '@/store'
import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'
import { FileDrop } from '@/components/molecules'
import { Button } from '@clickmax/ui'
import { useErrors } from '@/hooks'

export default function AffiliatesPageSettings ({ configId }) {
  const t = useTranslations('AffiliatesSettings.Body')
  const t2 = useTranslations('AffiliatesSettings.Toast')
  const { affiliatesConfigs } = useSnapshot(globalStore)
  const errorMessages = useTranslations('Error')
  const preventCache = Date.now()

  const { getMessage } = useErrors(errorMessages)

  const uploadImage = async (files) => {
    const file = files[0]

    const { isSuccess, error } =
      await affiliatesConfigsActions.uploadConfigThumbnail(configId, file)

    if (isSuccess) {
      globalActions.toast.open({
        title: t2('title'),
        description: t2('description'),
        type: 'success',
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <div className="bg-white flex gap-10 rounded-2xl px-6 py-[32px] w-full justify-between">
      <div className="w-[420px]">
        <div className="flex flex-col gap-5 w-full">
          <p className="text-lg font-semibold text-black-base">
            {t('affiliatesDefition')}
          </p>
          <p className="text-sm text-gray-900">{t('affiliatesDefitionSub')}</p>
        </div>
      </div>
      <div className="w-full max-w-[685px]">
        {
          configId && (
            <div className="flex flex-col gap-5  border-b-2 pb-10 border-gray-100">
              <p className="text-lg font-semibold text-gray-900">
                {t('projectImage')}
              </p>

              <FileDrop
                fileDropConfig={{
                  onDrop: e => uploadImage(e),
                  accept: { 'image/*': ['.png', '.jpg'] },
                }}
              >
                <div
                  className=
                  'bg-[#F8F9FA] rounded-2xl relative w-full h-36 flex items-center justify-center flex-col transition-all'
                >
                  {affiliatesConfigs?.thumbnail &&
                    affiliatesConfigs?.thumbnail !== ''
                    ? (
                      <>
                        <div
                          className={`rounded-lg w-full h-full absolute bg-[#2c2c2caa] opacity-${0
                            } transition-opacity`}
                        >
                          <div className="flex items-center justify-center h-full">
                            <Button className="bg-white text-heading">
                              {t('replaceImage')}
                            </Button>
                          </div>
                        </div>
                        <div className="w-full h-full">
                          <img
                            src={`${affiliatesConfigs.thumbnail}?${preventCache}`}
                            alt={t('replaceImageAlt')}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                      </>
                      )
                    : (
                      <div className="flex gap-4 flex-col items-center">
                        <p className="text-sm font-semibold text-primary-800">
                          {t('uploadFiles')}
                        </p>
                        <div className='text-center'>
                          <span className="text-xs font-medium text-gray-600">
                            {t('formatSuports')}
                          </span>
                          <p className="text-xs font-medium text-gray-600">
                            {t('resolutionRecomend')}{' '}
                          </p>
                        </div>
                      </div>
                      )}
                </div>
              </FileDrop>
            </div>
          )
        }

        <div className="flex flex-col border-b-2 gap-5 pb-10 mt-10 border-gray-100">
          <p className="text-lg font-semibold text-black-base pb-5">
            {t('projectDescription')}
          </p>
          <TextArea
            value={affiliatesConfigs.description}
            placeholder={t('projectDescriptionSub')}
            className="rounded-3xl min-h-[200px]"
            maxLength={320}
            onChange={e =>
              affiliatesConfigsActions.setDescription(e.target.value)
            }
          />
        </div>

        <div className="flex flex-col pb-10 mt-10 gap-5 border-b-2 border-gray-100">
          <p className="text-lg font-semibold text-black-base">
            {t('aboutTheProductor')}
          </p>
          <TextArea
            value={affiliatesConfigs.about}
            placeholder={t('aboutTheProductorSub')}
            maxLength={320}
            className="rounded-3xl min-h-[200px]"
            onChange={e => affiliatesConfigsActions.setAbout(e.target.value)}
          />
        </div>

        <div className="flex justify-between w-full pb-10 mt-10">
          <p className="text-lg font-semibold text-black-base">
            {t('avalibleOnMarketplace')}
          </p>
          <Switch
            enabled={affiliatesConfigs.isOnMarketplace}
            onChange={e => affiliatesConfigsActions.toggleMarketplaceStatus()}
          />
        </div>
      </div>
    </div>
  )
}
