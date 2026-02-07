'use client'

import { cn } from '@/utils/classnames'
import Image from 'next/image'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { useTranslations } from 'next-intl'

const RadioGroupCards = ({ name, value, options, onChange, disableDelete }) => {
  const t = useTranslations('Components.RadioGroupCards')

  const {
    checkout: { plans },
  } = useSnapshot(globalStore)

  return (
    <div className='flex flex-wrap gap-6 mb-6'>
      {options.map(option => (
        <div
          key={option.id}
          className='w-full flex gap-4 rounded-2xl border border-details-outline p-6 cursor-pointer min-h-[118px]'
          onClick={() => onChange({ target: { name, value: option.value } })}
        >
          <Image
            className='max-h-[32px]'
            width={46}
            height={32}
            src={`https://dashboard.mundipagg.com/emb/images/brands/${option?.brand?.toLowerCase()}.jpg`}
          />
          <div className='w-full text-start'>
            <p className='text-sm font-medium text-black-base pb-2 leading-none capitalize'>{option.brand}</p>
            <p className='text-sm font-medium text-black-base pb-4 leading-none'>• • • • {option.lastDigits}</p>
            {
              !disableDelete && !option.isDefault && (
                  <p
                    className='text-xs font-semibold text-error-max'
                    onClick={(e) => {
                      e.stopPropagation()
                      modalActions.open({
                        id: Modals.DELETE_CREDIT_CARD,
                        info: {
                          cardId: option.id,
                          planId: plans.data?.id,
                        },
                      })
                    }}
                  >
                    {t('delete')}
                  </p>
              )
            }
          </div>
          <div
            className={
              value?.id === option.value
                ? 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-primary-max'
                : 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#D7D9DC]'
            }
          >
            <span className='flex items-center justify-center w-5 h-5 rounded-full'>
              <i
                className={cn(
                  'block w-[10px] h-[10px] rounded-full',
                  value?.id === option.value && 'bg-primary-ultra'
                )}
              ></i>
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default RadioGroupCards
