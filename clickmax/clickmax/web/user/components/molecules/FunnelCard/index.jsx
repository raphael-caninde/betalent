'use client'

import { motion } from 'framer-motion'
import { cn } from '@/utils/classnames'
import { Button, Icons } from '@/components/atoms'
import { useTranslations } from 'next-intl'

export default function FunnelCard ({ selected, onSelect, blank, id, name, imageUrl, type, pageCount, onPreview, category }) {
  const t = useTranslations('Components.FunnelCard')
  const f = useTranslations('FunnelTypes')

  const defaultProps = {
    layout: true,
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.5 },
    'aria-checked': selected,
  }

  if (blank) {
    return (
      <motion.li
        data-cy="blank-template"
        key={'blank'}
        className={cn(
          'cursor-pointer rounded-2xl border border-details-line border-dashed bg-white h-[289px] w-full max-w-[258px] flex justify-center items-center transition-colors hover:border-primary-max',
          { 'border-primary-max': selected }
        )}
        {...defaultProps}
        onClick={onSelect}
      >
        <div className="flex flex-col items-center justify-center gap-2">
          <Icons.PlusThin className="stroke-primary-max" />
          <p className="font-bold text-primary-max font-base">
          {t('blank')}
          </p>
        </div>
      </motion.li>
    )
  }

  return (
    <motion.li
      key={id}
      className={cn(
        'group p-6 border border-details-line rounded-2xl h-[289px] w-full max-w-[258px] cursor-default transition-colors hover:border-primary-max',
        { 'border-primary-max': selected }
      )}
      {...defaultProps}
    >
      <p className='text-sm font-bold text-heading'>{name}</p>

      <p className='text-sm font-medium text-subtitle my-2'>{f(type)}</p>

      <div className='relative'>
        {imageUrl
          ? (
        <img
          src={imageUrl}
          className="w-[210px] h-[136px] object-cover object-top rounded"
          alt={name}
          width={210}
          height={136}
        />
            )
          : (
            <Icons.FunnelTemplatePlaceholder />
            )}

        <div className='rounded p-4 transition-opacity opacity-0 group-hover:opacity-100 absolute inset-0 w-full h-full bg-[#2c2c2ccc] flex items-center justify-center flex-col gap-2 text-center'>
            {category !== 'premium' && <Button className="btn-primary text-center w-full" onClick={onSelect}>{t('toUse')}</Button>}
            <Button className="btn-outlined text-center w-full text-white" onClick={onPreview}>{t('preview')}</Button>
        </div>
      </div>

      <div className='flex items-end justify-between mt-2'>
        <div>
          <p className='text-subtitle font-medium text-sm'>{pageCount}</p>
          <p className='text-xs text-heading font-medium'>{t('pages')}</p>
        </div>

        <p
          className='text-heading text-[10px] leading-4 rounded-xl px-2 py-1 border border-solid border-success-medium bg-success-minus font-bold'
        >
          {t(category)}
        </p>
      </div>
    </motion.li>
  )
}
