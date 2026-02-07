'use client'

import { cn } from '@/utils/classnames'
import { extractInitials } from '@/utils/extractInitials'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import Link from 'next/link'
export const ProductCard = ({
  name,
  coverImage,
  isReleased,
  idProduct,
  totalTimeInSeconds,
  numberOfModules,
  numberOfLessons,
  numberOfAttachments,
  numberOfStudents,
  secondsWatched,
  products
}) => {
  const params = useParams()
  const minutes = Math.floor((secondsWatched ?? 0) / 60).toLocaleString('pt-BR')
  const hours = Math.floor((totalTimeInSeconds ?? 0) / 3600).toString().padStart(2, '0')

  const { membersAreaId } = params

  const t = useTranslations('CreateModules.ListCourses')

  return (
    <div className="flex justify-between items-start rounded-2xl bg-white p-5">
      <div className="flex justify-center">
        {coverImage
          ? (
          <img
            src={coverImage}
            alt="Rounded"
            className="rounded-full w-[60px] h-[60px] object-cover"
          />
            )
          : (
          <div className="rounded-full w-[60px] h-[60px] bg-primary-100 flex items-center justify-center text-primary-800 font-bold text-xl">
            {extractInitials(name)}
          </div>
            )}

        <div className="flex flex-col ml-3">
          <p className="text-xl text-primary-800 font-semibold">{name}</p>
          <div
            className={cn(
              'rounded-full text-sm text-center bg-[#328727] text-white mt-3 p-1 inline-flex w-fit text-[9px] px-2 py-0.5',
              isReleased ? 'bg-[#328727]' : 'bg-red-400'
            )}
          >
            {isReleased ? t('publish') : t('unpublished')}
          </div>
        </div>
      </div>

      <div>
        <p className="text-[#666E78] text-sm font-semibold mb-3">
          {t('connectedProduct')}
        </p>
       <div>
        {products?.map((product) => {
          return <p key={product.id} className="text-[#36383E] text-sm font-bold">{product.name}</p>
        })}
       </div>
      </div>

      <div className="border-x border-[#D1D8E2] px-6">
        <p className="text-[#666E78] text-sm font-semibold mb-3">
          {t('engagement')}
        </p>
        <p className="text-[#36383E] text-sm font-bold">{numberOfStudents ?? 0} {t('clients')}</p>
        <p className="text-[#36383E] text-sm font-bold">
          {minutes} {t('minutesStudies')}
        </p>
      </div>

      <div>
        <p className="text-[#666E78] text-sm font-semibold mb-3">
          {t('structProduct')}
        </p>
        <p className="text-[#36383E] text-sm font-bold">
          {hours} {t('hours')} |{' '}
          {numberOfModules ?? 0} {t('modules')}, {numberOfLessons ?? 0}{' '}
          {t('classes')}{' '}
        </p>
        <p className="text-[#36383E] text-sm font-bold">
          {numberOfAttachments} {t('materialPDF')}
        </p>
      </div>

      <div
        className="text-primary-500 font-semibold text-sm cursor-pointer"
      >
        <Link href={`/members-area/${membersAreaId}/course/detail/${idProduct}`}>
          {t('editProduct')}
        </Link>
      </div>
    </div>
  )
}
