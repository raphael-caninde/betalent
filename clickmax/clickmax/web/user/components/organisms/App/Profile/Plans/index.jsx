'use client'

import { globalStore } from '@/store'
import { SectionBox } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { modalActions } from '@/store/ducks/modal'
import { Drawers } from '@/constants'
import { useEffect } from 'react'
import { sellerActions } from '@/store/ducks/seller'
import { Icons } from '@/components/atoms'
import ListCardsDrawer from './ListCardsDrawer'
import HistoryPaymentDrawer from './HistoryPaymentDrawer'
import { checkoutActions } from '@/store/ducks/checkout'

export default function Plans () {
  const t = useTranslations('Profile.Plans')
  const format = useFormatter()

  const {
    seller: { showBuyerPurchases: { data } },
    checkout: { defaultCardPlan },
    user: { profile, access },
  } = useSnapshot(globalStore)

  useEffect(() => {
    sellerActions.getBuyerPurchases()
    checkoutActions.showCards()
  }, [defaultCardPlan.isSuccess])

  return (
    <div className="flex flex-col gap-8">
      <SectionBox.Assembled title={t('myPlan')} subtitle={t('planDescription')} >
        <div className='flex flex-col gap-5'>
          {
            data?.plans?.map((plan, index) => (
              <div key={plan.id} className='flex items-center gap-4 md:gap-6'>
                <img src={plan.thumbnail} alt={plan.name} width={72} height={72} />
                <div className='w-full flex justify-between items-center'>
                  <div className='flex flex-col gap-3'>
                    <div className='flex gap-2 items-center'>
                      <p className='text-base font-semibold'>{t('plan')}{' '}{plan.name}</p>
                      {(index === 0 && profile?.flags?.plansEnabled) && <a href='/plans' className='text-xs font-semibold text-primary-800'>{t('viewPlans')}</a>}
                    </div>
                    <p className='text-sm font-medium text-gray-500'>
                      {access?.features?.plan_type === 'mifge'
                        ? (
                        <>
                          {t('expirationDate')} <br />
                          {format.dateTime(new Date(plan.expireAt), {
                            year: 'numeric',
                            month: 'numeric',
                            day: 'numeric',
                          })}
                        </>
                          )
                        : (
                        <>
                          {t('nextPayment')} <br />
                          {format.number(plan.amount / 100 || 0, {
                            style: 'currency',
                            currency: 'BRL',
                          })} {t('day')} {format.dateTime(new Date(plan.expireAt), {
                            year: 'numeric',
                            month: 'numeric',
                            day: 'numeric',
                          })}
                        </>
                          )}
                    </p>
                  </div>
                  <div className='flex flex-col gap-4 items-end'>
                    <p className='text-sm font-medium text-gray-500'>•••• {plan.card?.lastDigits || '••••'}</p>
                    {
                      plan.invoices.length > 0 && (
                        <button type='button' onClick={() =>
                          modalActions.open({ id: Drawers.HISTORY_PAYMENT, info: { data: plan.invoices } })
                        } className='text-xs font-semibold text-primary-800 cursor-pointer'>{t('paymentHistory')}</button>
                      )
                    }
                    {
                      (plan.card && plan.type !== 'transaction') && (
                        <button type='button' onClick={() =>
                          modalActions.open({ id: Drawers.LIST_CARDS, info: plan })
                        } className='text-xs font-semibold text-primary-800 cursor-pointer'>{t('listCards')}</button>
                      )
                    }
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      </SectionBox.Assembled>
      {
        (data?.addons && data?.addons.length > 0) && (
          <SectionBox.Assembled title={t('packages')} subtitle={t('packagesDescription')} >
            <div className='w-full flex flex-col gap-8'>
              {
                data?.addons?.map(addon => (
                  <div key={addon.id} className='w-full flex justify-between items-center gap-6'>
                    <img src={addon.thumbnail} alt={addon.name} width={72} height={72} />
                    <div className='w-full flex justify-between items-center'>
                      <div className='flex flex-col gap-3'>
                        <p className='text-lg font-semibold text-black-base'>Add-on {addon.name}</p>
                        <p className='text-sm font-medium text-gray-500'>{t('nextPayment')} <br /> {format.number(addon.amount / 100 || 0, {
                          style: 'currency',
                          currency: 'BRL',
                        })} {t('day')} {format.dateTime(new Date(addon.expireAt), {
                          year: 'numeric',
                          month: 'numeric',
                          day: 'numeric',
                        })}</p>
                      </div>
                      <div className='flex flex-col gap-4 items-end'>
                        <div className='flex items-center gap-2'>
                          <Icons.CreditCard />

                          <p className='text-sm font-medium text-gray-500'>•••• {addon.card?.lastDigits || '••••'}</p>
                        </div>
                        {
                          addon.invoices.length > 0 && (
                            <p onClick={() =>
                              modalActions.open({ id: Drawers.HISTORY_PAYMENT })
                            } className='text-xs font-semibold text-primary-800 cursor-pointer'>{t('paymentHistory')}</p>
                          )}
                        {
                          addon.card && (
                            <button type='button' onClick={() =>
                              modalActions.open({ id: Drawers.LIST_CARDS, info: addon })
                            } className='text-xs font-semibold text-primary-800 cursor-pointer'>{t('listCards')}</button>
                          )
                        }
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
          </SectionBox.Assembled>
        )
      }
      <ListCardsDrawer />
      <HistoryPaymentDrawer />
    </div>
  )
}
