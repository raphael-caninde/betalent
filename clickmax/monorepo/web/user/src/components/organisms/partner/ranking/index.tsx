import { useTranslation } from 'react-i18next'
import { useGetRankingQuery } from '@/services/affiliates/use-affiliates-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { formatPriceInCents } from '@/utils/format-price-in-cents'

export function Ranking() {
  const { t: translations } = useTranslation()
  const t = translations('WelcomePartner.Ranking', { returnObjects: true })

  const { data: showRanking } = useGetRankingQuery()
  const { data } = useUserQuery()
  const profile = data

  const rankingEmpty = {
    email: 'template@clickmax.io',
    firstName: 'Atualizando',
    lastName: 'contagem…',
    salesInCents: 0,
    totalSales: 0,
  }

  const rank =
    showRanking && showRanking.ranking?.length > 2
      ? showRanking.ranking
      : [rankingEmpty, rankingEmpty, rankingEmpty]

  const headTable = [t.Table.classification, t.Table.name, t.Table.sales, t.Table.monthlyBilling]

  function positionComponent(index: number) {
    switch (index) {
      case 0:
        return (
          <img
            className="size-"
            src="/images/welcome-partner/place-first.svg"
            alt="Troféu Primeiro Lugar"
            width={35}
            height={35}
          />
        )
      case 1:
        return (
          <img
            className="size-9"
            src="/images/welcome-partner/place-second.svg"
            alt="Troféu Segundo Lugar"
            width={35}
            height={35}
          />
        )
      case 2:
        return (
          <img
            className="size-9"
            src="/images/welcome-partner/place-third.svg"
            alt="Troféu Terceiro Lugar"
            width={35}
            height={35}
          />
        )
      default:
        return (
          <span className="font-bold text-white-1 text-xl leading-none">
            {index + 1 < 10 ? `0${index + 1}` : index + 1}
          </span>
        )
    }
  }

  return (
    <section className="mt-9 flex flex-col items-center rounded-2xl bg-[url(/images/welcome-partner/bg-rank.webp)] bg-cover bg-white px-28 py-8">
      <h2 className="mt-7 mb-12 text-center font-manrope font-medium text-[#494b4f] text-[32px] leading-tight">
        {t.title1}
        <br />
        {t.title2}
      </h2>

      <div className="flex w-full flex-col">
        {rank?.length > 2 && (
          <div className="-mb-2 flex items-end rounded-tl-2xl rounded-tr-2xl bg-[#1a255e] px-16 pt-14 mix-blend-color-burn">
            <div className="flex flex-1 flex-col items-center rounded-tl-[36px] border-white/20 border-t-2 border-l-2 bg-gradient-to-b from-white/10 to-white/0 pb-5">
              <img
                className="-mb-[40px] -mt-[60px] h-auto w-[120px]"
                src="/images/welcome-partner/silver.svg"
                alt="Medalha de Prata"
                width={65}
                height={65}
              />
              <h3 className="mt-4 mb-3 bg-[linear-gradient(312deg,_#7A96AC_0%,_#EAEFF3_18%,_#C2D4E1_31%,_#FFFFFF_49%,_#D4DEE5_62%,_#ABBDC8_79%,_#BCCAD7_95%)] bg-clip-text text-center font-bold text-[transparent] text-lg leading-normal">
                {`${rank[1]?.firstName} ${rank[1]?.lastName}`}{' '}
                {rank[1]?.email === profile?.profile.email && '(você)'}
              </h3>
              <span className="font-bold text-lg text-white leading-normal">
                {formatPriceInCents(rank[1]?.salesInCents ?? 0)}
              </span>
            </div>

            <div className="flex flex-[1.7] flex-col items-center rounded-tl-[36px] rounded-tr-[36px] border-2 border-white/20 border-b-0 bg-gradient-to-b from-white/10 to-white/0 pb-5">
              <img
                className="-mb-6 -mt-16 h-auto w-40 object-none"
                src="/images/welcome-partner/gold.svg"
                alt="Medalha de Ouro"
                width={80}
                height={80}
              />
              <h3 className="mt-4 mb-3 bg-[linear-gradient(312deg,_#8C421D_0%,_#FBE67B_33%,_#FCFBE7_54%,_#F7D14E_77%,_#D4A041_100%)] bg-clip-text text-center font-bold text-2xl text-[transparent] leading-normal">
                {`${rank[0]?.firstName} ${rank[0]?.lastName}`}{' '}
                {rank[0]?.email === profile?.profile.email && '(você)'}
              </h3>
              <span className="font-bold text-2xl text-white leading-normal">
                {formatPriceInCents(rank[0]?.salesInCents ?? 0)}
              </span>
            </div>

            <div className="flex flex-1 flex-col items-center rounded-tr-[36px] border-white/20 border-t-2 border-r-2 bg-gradient-to-b from-white/10 to-white/0 pb-5">
              <img
                className="-mb-[40px] -mt-[60px] h-auto w-[120px]"
                src="/images/welcome-partner/bronze.svg"
                alt="Medalha de Bronze"
                width={65}
                height={65}
              />
              <h3 className="mt-4 mb-3 bg-[linear-gradient(312deg,_#9E8976_0%,_#7A5E50_19%,_#F6D0AB_41%,_#9D774E_61%,_#C99B70_86%,_#795F52_100%)] bg-clip-text text-center font-bold text-[transparent] text-lg leading-normal">
                {`${rank[2]?.firstName} ${rank[2]?.lastName}`}{' '}
                {rank[2]?.email === profile?.profile.email && '(você)'}
              </h3>
              <span className="font-bold text-lg text-white leading-normal">
                {formatPriceInCents(rank[2]?.salesInCents ?? 0)}
              </span>
            </div>
          </div>
        )}
        <table className="w-full table-auto border-separate border-spacing-x-0 border-spacing-y-2">
          <thead className="bg-[#1a255e] mix-blend-color-burn">
            <tr className="bg-white-1/5">
              {headTable?.map((item, index) => (
                <th
                  className={cn('px-6 py-3 text-left', {
                    'rounded-bl-lg': index === 0,
                    'rounded-br-lg text-right': index + 1 === headTable.length,
                  })}
                  key={Math.random()}
                >
                  <span className="font-medium text-sm text-white leading-relaxed">{item}</span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="space-y-6">
            {rank?.map((item, index) => (
              <tr
                className={cn('mt-6 h-15 bg-white/80 text-[#717984]', {
                  'bg-[#0000d1]/50 text-white': item.email === profile?.profile.email,
                })}
                key={Math.random()}
              >
                <td className="rounded-s-lg border-white/20 border-y border-l px-6 py-3 text-left">
                  <span className="font-bold text-xl leading-none">{positionComponent(index)}</span>
                </td>
                <td className="border-white/20 border-y px-6 py-3 text-left">
                  <span className="font-normal text-sm leading-none">
                    {`${item?.firstName} ${item?.lastName}`}{' '}
                    {item.email === profile?.profile.email && t.you}
                  </span>
                </td>
                <td className="border-white/20 border-y px-6 py-3 text-left">
                  <span className="font-normal text-sm leading-none">{item.totalSales}</span>
                </td>
                <td className="rounded-e-lg border-white/20 border-y border-r px-6 py-3 text-right">
                  <span className="font-normal text-sm leading-none">
                    {formatPriceInCents(item?.salesInCents ?? 0)}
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
