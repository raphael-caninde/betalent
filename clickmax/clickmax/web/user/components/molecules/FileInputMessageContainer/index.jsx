'use client'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'

export const FileInputMessageContainer = ({ messageSize = '', accept, maxFileSize, id, customClassName = 'w-[295px]', errors }) => {
  const t = useTranslations('Fileinput')

  return (
    <label htmlFor={id} className={cn(`${customClassName} bg-[#F8F9FA] rounded-2xl border p-11 flex flex-col items-center justify-center`, {
      'border-red-500': errors
    })}>
      <p className='text-[#1D0092] font-semibold text-xs mb-6 uppercase text-center'>{t('DragFile')}</p>
      <p style={{ width: '160px' }} className='w-[160px] text-[#1D0092] font-semibold text-[9px] text-center uppercase'>{t('SupportedFormat')}: {accept} {t('MaximumSize')}: {maxFileSize}, {messageSize}</p>
    </label>
  )
}
