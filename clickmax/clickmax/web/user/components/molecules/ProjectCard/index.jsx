'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { cn } from '@/utils/classnames'
import Link from 'next/link'
import { useRouter } from '@/hooks'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'

export default function ProjectCard ({
  slug,
  name,
  imageIconUrl,
  blank,
  marketplace,
  isAffiliationActive,
  isAvailableForAffiliation
}) {
  const t = useTranslations('Components.ProjectCard')
  const titleSplit = name?.split(' ')
  const titleAbbr =
    titleSplit.length > 1
      ? `${titleSplit[0].charAt(0)}${titleSplit[titleSplit.length - 1].charAt(
        0
      )}`.toUpperCase()
      : `${name.substring(0, 2)}`.toUpperCase()

  const { isProjectsAffiliated } = useRouter()

  const affiliationActive = isAffiliationActive ? t('active') : t('inactive')

  if (marketplace) {
    return (
          <Link href='/marketplace' >
            <div className='w-[304px] bg-card-project-marketplace rounded-2xl min-h-[386px] flex flex-col gap-2 p-8'>
              <p className='text-xs font-semibold text-white'>{t('marketplace')}</p>
              <p className='text-[22px] font-semibold text-white'>{t('marketplaceTitle')}</p>
              <p className='text-xs font-medium text-white'>{t('marketplaceDescription')}</p>
            </div>
          </Link>
    )
  }

  if (blank) {
    return (
      <Link href='/projects/create' >
        <div className='w-[304px] rounded-2xl border border-dashed border-gray-400 min-h-[386px] flex items-center justify-center'>
          <div className='flex flex-col items-center gap-6'>
            <div className='w-14 h-14 rounded-full bg-primary-800 flex items-center justify-center text-white text-2xl font-bold'>
              +
            </div>
            <p className='text-sm font-medium text-gray-900'>{t('createNew')}</p>
          </div>
        </div>
      </Link>
    )
  }

  return (

    <div className="relative w-[304px] min-h-[386px] flex flex-col justify-between bg-white rounded-2xl px-6 py-10">
      {isProjectsAffiliated && <p className='absolute top-6 right-6 py-1 px-2 bg-primary-100 text-[9px] font-semibold text-primary-800 rounded-full uppercase'>{t('affiliated')}</p>}
      {(isAvailableForAffiliation && !isProjectsAffiliated) && <p className='absolute top-6 right-6 py-1 px-2 bg-[#B3FF53] text-[9px] font-semibold text-primary-800 rounded-full uppercase'>{t('qualifiedAffiliation')}</p>}
      <div className='flex flex-col gap-8'>
        {imageIconUrl
          ? (
            <Image
              src={imageIconUrl}
              alt={'Logo'}
              width={64}
              height={64}
              className="min-w-[64px] min-h-[64px] rounded-full z-20"
            />
            )
          : (
            <div
              className={cn(
                'max-w-[64px] min-h-[64px] bg-card-project rounded-full flex items-center justify-center font-semibold text-2xl text-white',
              )}
            >
              {titleAbbr}
            </div>
            )}
        <p className='text-lg font-semibold text-black-base capitalize'>{name}</p>
      </div>
      <div className='flex flex-col gap-6'>
        {isProjectsAffiliated && <span className='text-xs font-semibold text-gray-600 flex gap-2 items-center uppercase'><p className={cn('w-2 h-2 rounded-full', isAffiliationActive ? 'bg-[#18B700]' : 'bg-[#FF4842]')}></p>{affiliationActive}</span>}
        <hr />
        {
          isAffiliationActive || !isProjectsAffiliated
            ? (
            <Link href={`/projects/${slug}/edit/dashboard`} className='text-sm font-semibold text-primary-500 max-w-max'>{t('config')}</Link>
              )
            : (
            <button type='button' onClick={() => modalActions.open({ id: Modals.INACTIVE_PROJECT_MODAL })} className='text-sm font-semibold text-primary-500 max-w-max'>{t('config')}</button>
              )
        }
      </div>
    </div>

  )
}
