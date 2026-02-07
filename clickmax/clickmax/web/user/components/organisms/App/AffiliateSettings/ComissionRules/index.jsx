'use client'

import { Switch } from '@/components/atoms'
import { globalStore } from '@/store'
import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'
import { Input } from '@clickmax/ui'
import { useTranslations } from 'next-intl'

import { useSnapshot } from 'valtio'

export default function ComissionRules () {
  const t = useTranslations('AffiliatesSettings.Body')

  const { affiliatesConfigs } = useSnapshot(globalStore)

  // const rulesComissionOptions = [
  //   {
  //     value: 'query_params_only',
  //     name: t('Options.lastClick'),
  //   },
  // ]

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

        {/* <div className="flex justify-between items-center border-b-2 pb-10 border-gray-100">
          <p className="text-lg font-semibold text-black-base">
            {t('comissionRules')}
          </p>
          <Select
            value={affiliatesConfigs.rulesComission}
            id="select-page-type"
            className="max-w-[320px] rounded-full p-5"
            items={rulesComissionOptions}
          />
        </div> */}

        <div className="flex justify-between items-center border-b-2 pb-10 mt-10 border-gray-100">
          <p className="text-lg font-semibold text-black-base">
            {t('approveeAffiliates')}
          </p>
          <Switch
            enabled={affiliatesConfigs.aproveeAfifiliates}
            onChange={e => affiliatesConfigsActions.setAproveeAfifiliates(e)}
          />
        </div>

        {/* <div className="flex justify-between items-center border-b-2 pb-10 mt-10 border-gray-100">
          <p className="text-lg font-semibold text-black-base">
            {t('receiveAffiliatesEmail')}
          </p>
          <Switch
            enabled={affiliatesConfigs.receiveEmailNotifications}
            onChange={e => affiliatesConfigsActions.setReceiveEmailNotifications(e)}
          />
        </div> */}

        {/* <div className="flex justify-between items-center border-b-2 pb-10 mt-10 border-gray-100">
          <p className="text-lg font-semibold text-black-base">
            {t('buyerDatas')}
          </p>
          <Switch
            enabled={affiliatesConfigs.accessBuyerDatas}
            onChange={e => affiliatesConfigsActions.setAccessBuyerDatas(e)}
          />
        </div> */}

        <div className="flex flex-col pb-10 mt-10 gap-5">
          <p className="text-lg font-semibold text-black-base">
            {t('emailSupport')}
          </p>
          <Input.Field
            id="email"
            value={affiliatesConfigs.emailSuport}
            placeholder='emailusuario@clickmax.com.br'
            onChange={e => affiliatesConfigsActions.setEmailSuport(e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}
