'use client'

import { Icons, Spinner, Typography } from '@/components/atoms'
import { globalStore } from '@/store'
import { checkoutActions } from '@/store/ducks/checkout'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function HistoryPaymentPage () {
  const options = { year: 'numeric', month: 'numeric', day: 'numeric' }

  const {
    checkout: { orders },
  } = useSnapshot(globalStore)

  useEffect(() => {
    checkoutActions.orders()
  }, [])

  if (orders.isLoading || !orders.data) {
    return (
      <div className='w-screen h-screen flex justify-center items-center'>
        <Spinner />
      </div>
    )
  }

  return (
    <main className='w-full max-w-[680px] flex flex-wrap justify-center pt-8 m-auto gap-16'>
      <title>Clickmax | Histórico de Cobrança</title>

      <Icons.Logo />

      <div className='w-full'>
        <Typography.Title>Histórico de Cobrança</Typography.Title>
        <div className='w-full pt-12'>
          <div className='flex justify-between pb-2'>
            <Typography.Body size='sm' className='text-subtitle'>
              Detalhes
            </Typography.Body>
            <Typography.Body size='sm' className='text-subtitle'>
              valor
            </Typography.Body>
          </div>
          <ul>
            {orders.data?.map((order, index) => (
              <li
                key={index}
                className='flex justify-between items-start py-4 border-b divide-gray-100'
              >
                <div>
                  <Typography.Title className='text-sm font-semibold pb-2'>
                    {new Date(order.createdAt).toLocaleDateString(
                      'pt-BR',
                      options
                    )}
                  </Typography.Title>
                  <Typography.Body className='text-sm font-semibold'>
                    {order.renewedFromId ? 'Renovação' : 'Compra de plano'}
                  </Typography.Body>
                </div>
                <Typography.Title className='text-sm font-semibold'>
                  {order.price.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </Typography.Title>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
