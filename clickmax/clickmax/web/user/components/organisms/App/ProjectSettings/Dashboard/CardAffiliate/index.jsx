import { Tooltip } from '@/components/atoms'
import { useCopyToClipboard } from '@/hooks'
import { globalStore } from '@/store'
import { Icons } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

export default function CardAffiliate () {
  const t = useTranslations('ProjectSetting.Dashboard.CardAffiliate')

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { affiliates: { showImportedProjectInfo: { data } } } = useSnapshot(globalStore)
  const publicEnvPayments = process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL

  return (
    <div className="w-full flex gap-6">
      <div className="cm-box max-w-[237px] flex flex-col gap-6">
        <div className='flex flex-col gap-2'>
          <p className='text-xs font-medium text-base-black'>{t('rate')}</p>
          <p className='text-[40px] font-semibold text-black-base'>{data?.originalProjectInfo?.commission}%</p>
        </div>

        {/* <div>
          <p className='text-xs font-medium text-black-base'>{t('status')}</p>
          <div>
            <p className='text-base font-medium text-black-base'>{data?.originalProjectInfo?.isActive ? t('active') : t('inactive')}</p>
          </div>
        </div> */}

        <div>
          <p className='text-xs font-medium text-black-base'>{t('producer')}</p>
          <p className='text-sm font-semibold text-black-base'>{data?.originalProjectInfo?.ownerName}</p>
        </div>
        {/* <Button variant="outlined" className='min-w-full'>{t('talkProducer')}</Button> */}
      </div>
      <div className="cm-box flex flex-col gap-10 min-h-[320px]">
        <p className='text-[22px] font-semibold text-black-base'>{t('link')}</p>
        <div className='flex flex-col gap-4'>
          {
            data?.funnelsLinks?.map((funnel, index) => (
            <div key={funnel.id} className='flex flex-col gap-4'>
              <p className='text-base font-medium text-black-base'>{t('funnel')} {funnel.name}</p>
              <div className=' bg-[#F8F9FA] min-w-[537px] p-6 py-[19px] rounded-full flex gap-6 items-center justify-between'>
                <a href={funnel.link} target='_blank' className='text-primary-500 max-w-[383px] truncate' rel="noreferrer">{funnel.link}</a>
                <Tooltip
                  message={t('copy')}
                  side="bottom"
                  open={openTooltip[index] || false}
                >
                  <Icons.Copy width={24} height={24} className="stroke-primary-500 cursor-pointer" onClick={() => handleTooltipCopy(funnel.link, index)} />
                </Tooltip>
              </div>
            </div>
            ))
          }
                    {
            data?.productsHashes?.map((product, index) => (
            <div key={product.id} className='flex flex-col gap-4'>
              <p className='text-base font-medium text-black-base'>{t('product')} {product.name}</p>
              <div className=' bg-[#F8F9FA] min-w-[537px] p-6 py-[19px] rounded-full flex gap-6 items-center justify-between'>
                <a href={`${publicEnvPayments}/${product?.offerHash}?a=${product?.affiliateHash}`} target='_blank' className='text-primary-500 max-w-[500px] truncate' rel="noreferrer">{`${publicEnvPayments}/${product?.offerHash}?a=${product?.affiliateHash}`}</a>
                <Tooltip
                  message={t('copy')}
                  side="bottom"
                  open={openTooltip[product?.affiliateHash] || false}
                >
                  <Icons.Copy width={24} height={24} className="stroke-primary-500 cursor-pointer" onClick={() => handleTooltipCopy(`${publicEnvPayments}/${product?.offerHash}?a=${product?.affiliateHash}`, product?.affiliateHash)} />
                </Tooltip>
              </div>
            </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}
