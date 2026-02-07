'use client'

import { banks } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { projectActions } from '@/store/ducks/project'
import { cn } from '@/utils/classnames'
import { Button, Icons, Spinner } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Body () {
  const t = useTranslations('WelcomeAffiliate.Body')
  const t2 = useTranslations('Profile.Wallet')
  const { hash } = useParams()
  const router = useRouter()

  const {
    project,
    seller: { showSeller },
  } = useSnapshot(globalStore)

  useEffect(() => {
    projectActions.show({ projectSlug: hash })
  }, [hash])

  useEffect(() => {
    globalActions.seller.getSeller()
  }, [])

  useEffect(() => {
    if (showSeller.data?.bankAccount) {
      router.push(`/projects/${hash}/edit/dashboard`)
    }
  }, [showSeller.data?.bankAccount])

  if (showSeller.data?.bankAccount) {
    return (
      <div className='fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-100'>
        <Spinner />
      </div>
    )
  }

  return (
    <div className='w-full flex flex-col gap-10 pt-10'>
      <div className='w-full px-7 pt-3 pb-0 flex justify-between bg-gray-100 rounded-3xl'>
        <div className='w-full max-w-[500px] pt-3'>
          <p className='max-w-[341px] text-2xl font-semibold text-black-base pb-4'>{t('congratulations')}</p>
          <p className='text-[13px] font-medium text-black-base'>{t('step')}</p>
          <div className='mt-4'>
            <progress value={showSeller.data?.bankAccount ? 100 : 50} max="100" className='progress-step-affiliate' />
            <p className='pt-2 text-base font-bold text-gray-900'>{t('step2')}</p>
          </div>
        </div>
        <div className='justify-end flex gap-11'>
          {project.show.data?.imageCoverUrl &&
            <div className='w-full max-w-[378px] min-w-[378px] min-h-[195px] max-h-[195px] rounded-t-3xl bg-[#B3FF53] flex justify-center items-end'>
              <img src={project.show.data?.imageCoverUrl} alt={project.show.data?.name} width={291} height={160} className='rounded-t-2xl' />
            </div>
          }
          <div className={cn('bg-[#B3FF53] rounded-full w-9 h-9 flex items-center justify-center mb-auto')}>
            <Icons.Check width={24} height={24} />
          </div>
        </div>
      </div>

      <div className='w-full cm-box flex justify-between items-center bg-gray-100 pb-10'>
        <div className='w-full max-w-[371px] flex flex-col gap-11'>
          <p className='text-2xl font-semibold text-primary-700'>{t('now')}</p>
          <p className='text-lg font-semibold text-gray-900 leading-none'>{t('description')}</p>
          {/* <p className='text-sm font-semibold text-[#0000FF]'>{t('later')}</p> */}
        </div>

        <div className='min-w-[438px] flex gap-11'>
          <div className='w-full max-w-[388px] flex flex-col gap-[23px]'>
            <div className='flex justify-between'>
              <p className='text-sm font-semibold text-gray-900'>{t2('bank')}</p>
              <p className='text-sm font-medium text-gray-900 w-full text-center'>{banks.find(bank => bank.value === showSeller.data?.bankAccount.bankCode)?.label || t2('notfound')}</p>
            </div>
            <hr />
            <div className='flex justify-between'>
              <div className='flex justify-between w-1/3 gap-2'>
                <p className='text-sm font-semibold text-gray-900'>{t2('agency')}</p>
                <p className='text-sm font-medium text-gray-900'>{showSeller.data?.bankAccount.agency}-{showSeller.data?.bankAccount.agencyDigit}</p>
              </div>
              <div className='flex justify-between w-1/2 gap-2'>
                <p className='text-sm font-semibold text-gray-900'>{t2('account2')}</p>
                <p className='text-sm font-medium text-gray-900'>{showSeller.data?.bankAccount.account}-{showSeller.data?.bankAccount.accountDigit}</p>
              </div>
            </div>
            {showSeller.data?.bankAccount === undefined
              ? (<Link href={`/seller?affiliateHash=${hash}`}>
                <Button className='min-w-full'>
                  {t2('registerBankAccount')}
                </Button>
              </Link>)
              : (<Link href={`/seller?affiliateHash=${hash}`}>
                <Button variant='outlined' className='min-w-full'>
                  {t2('edit')}
                </Button>
              </Link>)
            }
          </div>
          <div className={cn('bg-[#B3FF53] rounded-full w-9 h-9 flex items-center justify-center mb-auto', showSeller.data?.bankAccount === undefined && 'opacity-0')}>
            <Icons.Check width={24} height={24} />
          </div>
        </div>
      </div>

      {
        showSeller.data?.bankAccount && (
          <div className='w-full bg-[#B3FF53] p-8 pr-20 rounded-3xl flex justify-between items-center'>
            <div className='max-w-[525px] flex flex-col gap-9'>
              <p className='text-2xl font-semibold text-black-base'>{t('info')}</p>
              <Link href='/projects/{projectSlug}/edit/dashboard'><Button className='min-w-[342px]'>{t('access')}</Button></Link>
            </div>
            <img src="/images/welcome-affiliate/megaphone.png" alt="" />
          </div>
        )
      }
    </div>

  )
}
