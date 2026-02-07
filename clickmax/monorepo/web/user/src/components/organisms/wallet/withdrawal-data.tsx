import type { GetSeller2xx } from '@clickmax/payments-sdk'
import { Button } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { banks } from '@/constants/banks'
import useRouterHook from '@/hook/use-router'

interface WithdrawalDataProps {
  sellerInfo?: GetSeller2xx
}

export const WithdrawalData = ({ sellerInfo }: WithdrawalDataProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Wallet.WithdrawalData', {
    returnObjects: true,
  })

  const { orgSlug } = useRouterHook()

  if (!sellerInfo) {
    return (
      <div className="flex w-full flex-col gap-6 rounded-2xl bg-[#00000005] p-6 md:max-w-[420px]">
        <h4 className="font-bold font-plus-jakarta-sans text-base text-neutral-ultra-dark">
          {t.title}
        </h4>
        <div className="flex w-full flex-col items-center justify-center gap-6 self-center rounded-[14px] border-b border-b-[#00000014] bg-white p-6 shadow-box-shadow backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2">
            <h5 className="max-w-[80px] font-plus-jakarta-sans font-semibold text-slate-12 text-sm">
              {t.empty.title}
            </h5>
            <p className="font-inter text-[#989EA4] text-xs">{t.empty.description}</p>
          </div>

          <Link to={`/${orgSlug}/sales/seller`}>
            <Button className="min-w-[143px] py-[5px]">{t.empty.button}</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-6 rounded-2xl bg-[#00000005] p-6 md:max-w-[420px]">
      <h4 className="font-bold font-plus-jakarta-sans text-base text-neutral-ultra-dark">
        {t.title}
      </h4>

      <div className="flex w-full flex-col items-start gap-[5px] self-stretch">
        <div className="flex items-center gap-4 self-stretch rounded-xl bg-[#fcfcfdcc] px-5 py-[18px] shadow-header-team-shadow">
          <h6 className="min-w-[80px] font-inter font-normal text-slate-10 text-xs">
            {t.seller.title}
          </h6>
          <div className="flex w-full items-center justify-between gap-2">
            <p className="font-inter font-normal text-neutral-900 text-sm">
              {sellerInfo.firstName}
            </p>
            <Link
              to={`/${orgSlug}/sales/seller`}
              className="font-inter font-normal text-[#989EA4] text-xs underline"
            >
              {t.seller.change}
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4 self-stretch rounded-xl bg-[#fcfcfdcc] px-5 py-[18px] shadow-header-team-shadow">
          <h6 className="min-w-[80px] font-inter font-normal text-slate-10 text-xs">
            {t.bank.title}
          </h6>
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex flex-col">
              <p className="font-plus-jakarta-sans font-semibold text-slate-12 text-sm">
                {t.bank.bank}{' '}
                {banks.find((bank) => bank.value === sellerInfo?.bankAccount.bankCode)?.label ||
                  t.bank.notFoundBank}
              </p>
              <p className="font-medium font-plus-jakarta-sans text-harder text-sm">
                {t.bank.agency} {sellerInfo?.bankAccount.agency}
              </p>
              <p className="font-medium font-plus-jakarta-sans text-harder text-sm">
                {t.bank.account} {sellerInfo?.bankAccount.account}-
                {sellerInfo?.bankAccount.accountDigit}
              </p>
            </div>

            <Link
              to={`/${orgSlug}/sales/seller`}
              className="font-inter font-normal text-[#989EA4] text-xs underline"
            >
              {t.bank.edit}
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4 self-stretch rounded-xl bg-[#fcfcfdcc] px-5 py-[18px] shadow-header-team-shadow">
          <h6 className="min-w-[80px] font-inter font-normal text-slate-10 text-xs">
            {t.type.title}
          </h6>
          <div className="flex w-full items-center justify-between gap-2">
            <p className="font-inter font-normal text-neutral-900 text-sm">{t.type.automatic}</p>
            <button
              type="button"
              className="hidden font-inter font-normal text-[#989EA4] text-xs underline"
            >
              {t.type.change}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
