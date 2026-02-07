import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import Image from 'next/image'

import { formatPriceInCents } from '@/utils/formatPriceInCents'
import { cn } from '@/utils/classnames'
import { globalStore } from '@/store'

export function Ranking () {
  const t = useTranslations('WelcomePartner.Ranking')

  const {
    affiliates: { showRanking },
    profile,
  } = useSnapshot(globalStore)

  const rankingEmpty = {
    email: 'template@clickmax.io',
    firstName: 'Atualizando',
    lastName: 'contagem…',
    salesInCents: 0,
    totalSales: 0,
  }

  const rank = showRanking.data?.ranking?.length > 2 ? showRanking.data?.ranking : [rankingEmpty, rankingEmpty, rankingEmpty]

  const headTable = [
    t('Table.classification'),
    t('Table.name'),
    t('Table.sales'),
    t('Table.monthlyBilling'),
  ]

  function positionComponent (index) {
    switch (index) {
      case 0:
        return <Image className='size-' src='/images/welcome-partner/place-first.svg' alt='Troféu Primeiro Lugar' width={35} height={35} />
      case 1:
        return <Image className='size-9' src='/images/welcome-partner/place-second.svg' alt='Troféu Segundo Lugar' width={35} height={35} />
      case 2:
        return <Image className='size-9' src='/images/welcome-partner/place-third.svg' alt='Troféu Terceiro Lugar' width={35} height={35} />
      default:
        return <span className='text-white-1 text-xl font-bold leading-none'>{index + 1 < 10 ? `0${index + 1}` : index + 1}</span>
    }
  }

  return (
    <section className='py-8 px-28 bg-white bg-[url(/images/welcome-partner/bg-rank.webp)] bg-cover rounded-2xl mt-9 flex flex-col items-center'>
      <h2 className='text-center text-[#494b4f] text-[32px] font-medium font-manrope leading-tight mt-7 mb-12'>
        {t('title1')}
        <br />
        {t('title2')}
      </h2>

      <div className='flex flex-col w-full'>
        {rank?.length > 2 && (
          <div className='flex items-end px-16 mix-blend-color-burn bg-[#1a255e] rounded-tl-2xl rounded-tr-2xl -mb-2 pt-14'>
            <div className='flex-1 flex flex-col items-center rounded-tl-[36px] border-l-2 border-t-2 border-white/20 pb-5 bg-gradient-to-b from-white/10 to-white/0'>
              <Image className='w-[120px] -mt-[60px] -mb-[40px] h-auto' src='/images/welcome-partner/silver.svg' alt='Medalha de Prata' width={65} height={65} />
              <h3 className='text-center text-lg font-bold leading-normal bg-[linear-gradient(312deg,_#7A96AC_0%,_#EAEFF3_18%,_#C2D4E1_31%,_#FFFFFF_49%,_#D4DEE5_62%,_#ABBDC8_79%,_#BCCAD7_95%)] text-[transparent] bg-clip-text mt-4 mb-3'>
                {`${rank[1]?.firstName} ${rank[1]?.lastName}`} {rank[1]?.email === profile?.email && '(você)'}
              </h3>
              <span className='text-white text-lg font-bold leading-normal'>
                {formatPriceInCents(rank[1]?.salesInCents)}
              </span>
            </div>

            <div className='flex-[1.7] flex flex-col items-center rounded-tl-[36px] rounded-tr-[36px] border-2 border-b-0 border-white/20 pb-5 bg-gradient-to-b from-white/10 to-white/0'>
              <Image className='w-40 -mt-16 -mb-6 h-auto object-none' src='/images/welcome-partner/gold.svg' alt='Medalha de Ouro' width={80} height={80} />
              <h3 className='text-center text-2xl font-bold leading-normal bg-[linear-gradient(312deg,_#8C421D_0%,_#FBE67B_33%,_#FCFBE7_54%,_#F7D14E_77%,_#D4A041_100%)] text-[transparent] bg-clip-text mt-4 mb-3'>
                {`${rank[0]?.firstName} ${rank[0]?.lastName}`} {rank[0]?.email === profile?.email && '(você)'}
              </h3>
              <span className='text-white text-2xl font-bold leading-normal'>
                {formatPriceInCents(rank[0]?.salesInCents)}
              </span>
            </div>

            <div className='flex-1 flex flex-col items-center rounded-tr-[36px] border-r-2 border-t-2 border-white/20 pb-5 bg-gradient-to-b from-white/10 to-white/0'>
              <Image className='w-[120px] -mt-[60px] -mb-[40px] h-auto' src='/images/welcome-partner/bronze.svg' alt='Medalha de Bronze' width={65} height={65} />
              <h3 className='text-center text-lg font-bold leading-normal bg-[linear-gradient(312deg,_#9E8976_0%,_#7A5E50_19%,_#F6D0AB_41%,_#9D774E_61%,_#C99B70_86%,_#795F52_100%)] text-[transparent] bg-clip-text mt-4 mb-3'>
                {`${rank[2]?.firstName} ${rank[2]?.lastName}`} {rank[2]?.email === profile?.email && '(você)'}
              </h3>
              <span className='text-white text-lg font-bold leading-normal'>
                {formatPriceInCents(rank[2]?.salesInCents)}
              </span>
            </div>
          </div>
        )}
        <table className='w-full table-auto border-separate border-spacing-y-2 border-spacing-x-0'>
          <thead className='bg-[#1a255e] mix-blend-color-burn'>
            <tr className='bg-white-1/5'>
              {headTable?.map((item, index) => (
                <th
                  className={cn(
                    'py-3 px-6 text-left',
                    {
                      'rounded-bl-lg': index === 0,
                      'text-right rounded-br-lg': index + 1 === headTable.length
                    }
                  )}
                  key={Math.random()}
                >
                  <span className='text-white text-sm font-medium leading-relaxed'>
                    {item}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className='space-y-6'>
            {rank?.map((item, index) => (
              <tr
                className={cn(
                  'mt-6 bg-white/80 text-[#717984] h-15',
                  {
                    'bg-[#0000d1]/50 text-white': item.email === profile?.email
                  }
                )}
                key={Math.random()}
              >
                <td scope='row' className='py-3 px-6 text-left rounded-s-lg border-y border-l border-white/20'>
                  <span className='text-xl font-bold leading-none'>
                    {positionComponent(index)}
                  </span>
                </td>
                <td className='py-3 px-6 text-left border-y border-white/20'>
                  <span className='text-sm font-normal leading-none'>
                    {`${item?.firstName} ${item?.lastName}`} {item.email === profile?.email && t('you')}
                  </span>
                </td>
                <td className='py-3 px-6 text-left border-y border-white/20'>
                  <span className='text-sm font-normal leading-none'>
                    {item.totalSales}
                  </span>
                </td>
                <td className='py-3 px-6 text-right rounded-e-lg border-y border-r border-white/20'>
                  <span className='text-sm font-normal leading-none'>
                    {formatPriceInCents(item?.salesInCents)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
