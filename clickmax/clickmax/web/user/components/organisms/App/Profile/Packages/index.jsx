'use client'

import { addonsTypes } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { Button } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Packages () {
  const t = useTranslations('Profile.Packages')
  const format = useFormatter()

  const {
    user: {
      profile,
      loadingUpdateProfile: { success },
    },
  } = useSnapshot(globalStore)

  const getProfile = async () => {
    await globalActions.user.getProfile()
  }

  useEffect(() => {
    getProfile()
  }, [success])

  return (
    <div className="w-full flex flex-wrap gap-5">
      {addonsTypes.map(addon => (
        <div
          key={addon.id}
          className="w-full max-w-[304px] min-h-[347px] rounded-2xl bg-white p-6 flex flex-col justify-between"
        >
          <div className="flex flex-col gap-8">
            <div className="w-full max-w-[72px] min-h-[62px] flex flex-col items-center justify-between rounded-md p-2 bg-gray-100">
              <img src={`/images/profile/${addon.name}.png`} alt="" />
              <p className="text-[8px] font-semibold text-black-base">
                {addon.name}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-black-base">
                Add-on {addon.name}
              </p>
              <p className="text-xs font-medium text-gray-500">
                {t(addon.type)}
              </p>
            </div>
          </div>

          <div className="w-full flex flex-col gap-4 pt-">
            <hr />
            <div className="w-full flex justify-between items-center">
              <p className="text-sm font-semibold text-black-base">
                {format.number(addon.value / 100 || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}
                <span className="text-xs font-medium text-gray-500">
                  /{t('month')}
                </span>
              </p>
              <a
                href={`${process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL}/${addon.hash}?defaultEmail=${profile?.email}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outlined" className="min-w-[131px]">
                  {t('buy')}
                </Button>
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
