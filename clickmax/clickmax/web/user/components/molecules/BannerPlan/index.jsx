'use client'

import { Icons } from '../../atoms'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { cn } from '@/utils/classnames'
import Link from 'next/link'
import { useCheckPlanValidity } from '@/hooks'

export default function BannerPlan () {
  const {
    user: { access },
    checkout: { plans },
  } = useSnapshot(globalStore)

  const { bannerOpen, status, days } = useCheckPlanValidity(
    plans.data?.expireAt,
    plans.data?.automaticallyRenew
  )

  const statusMessage = {
    automaticRenewal:
      'Seu plano está prestes a expirar e sua renovação automática está ativada, você pode desativá-la quando quiser.',
    notAutomaticRenewal:
      'Sua assinatura está prestes a expirar. Para continuar aproveitando todas as vantagens, renove o plano antes da data de vencimento.',
    expired:
      `Houve um problema com a renovação da sua assinatura. Atualize suas informações em  até ${days} ${days === '1' ? 'dia' : 'dias'} para continuar aproveitando todas as vantagens.`,
  }

  if (access?.legacy || !bannerOpen) return <></>

  return (
    <div className='w-full px-6'>
      <div
        className={cn(
          'w-full px-6 py-4 rounded-lg justify-between items-center flex gap-2',
          status === 'expired' ? 'bg-[#FCE9E9]' : 'bg-[#FFFBDC]'
        )}
      >
        {status === 'expired'
          ? (
          <Icons.CloseCircle
            className='fill-error-max'
            width={24}
            height={24}
          />
            )
          : (
          <Icons.ExclamationTriangle
            className='fill-[#DFAD2F] stroke-white'
            width={24}
            height={24}
          />
            )}
        <p className='w-full text-[#000000] text-sm font-semibold'>
          {statusMessage[status]} {' '}
          <Link href='/plans' className='underline'>
            Ver opções de planos
          </Link>
        </p>
      </div>
    </div>
  )
}
