'use client'

import { motion } from 'framer-motion'
import { cn } from '@/utils/classnames'
import Image from 'next/image'
import { Button, Icons } from '@/components/atoms'
import { useTranslations } from 'next-intl'

export default function PageCard ({
  selected,
  blank,
  id,
  name,
  imageUrl,
  onSelect,
  onPreview,
  isPreview,
}) {
  const t = useTranslations('Components')

  const defaultProps = {
    layout: true,
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.5 },
    'aria-checked': selected,
  }

  if (blank && isPreview) {
    return (
      <motion.li
        data-cy="blank-template"
        key={'blankPreview'}
        className={cn(
          'group flex flex-wrap justify-between px-[14px] py-4 min-h-[274px] w-full max-w-[288px] cursor-pointer rounded-2xl bg-[#FFF] transition-all ease-in-out hover:border-primary-max outline-[#F0F2F8] hover:outline hover:outline-[6px]',
          { 'border-primary-max': selected, 'bg-[#F8F9FA]': isPreview }
        )}
        {...defaultProps}
        onClick={onSelect}
      >
        <div className="w-full">
          <div className="relative">
            <div className="max-w-[282px] h-[143px] object-cover object-top rounded-t-lg  bg-[#F0F2F8]" />
          </div>
          <div className="mt-[19px]">
            <p className="text-sm font-semibold leading-[16.8px] text-black-base truncate">
              {t('PageCard.blankPreview')}
            </p>
          </div>
        </div>
      </motion.li>
    )
  }

  if (blank && !isPreview) {
    return (
      <motion.li
        data-cy="blank-template"
        key={'blank'}
        className={cn(
          'group flex flex-wrap justify-between px-[14px] py-4 min-h-[274px] w-full max-w-[288px] cursor-pointer rounded-2xl bg-[#FFF] transition-all ease-in-out hover:border-primary-max outline-[#F0F2F8] hover:outline hover:outline-[6px]',
          { 'border-primary-max': selected, 'bg-[#F8F9FA]': isPreview }
        )}
        {...defaultProps}
        onClick={onSelect}
      >
        <div className="flex flex-col items-center justify-center gap-2 w-full">
          <Icons.PlusThin className="stroke-primary-max" />
          <p className="font-bold text-primary-max font-base">{t('PageCard.blank')}</p>
        </div>
      </motion.li>
    )
  }

  return (
    <motion.li
      key={id}
      className={cn(
        'group flex flex-wrap justify-between px-[14px] py-4 min-h-[274px] w-full max-w-[288px] cursor-pointer rounded-2xl bg-[#FFF] transition-all ease-in-out hover:border-primary-max outline-[#F0F2F8] hover:outline hover:outline-[6px]',
        { 'border-primary-max': selected, 'bg-[#F8F9FA]': isPreview }
      )}
      {...defaultProps}
      onClick={onSelect}
    >
      <div className="w-full">
        <div className="relative">
          {imageUrl
            ? (
            <Image
              src={imageUrl}
              className="w-full !max-w-[282px] w h-[143px] object-cover object-top rounded-t-lg border border-[#E8EBF1]"
              alt={name}
              width={282}
              height={143}
            />
              )
            : (
            <div className="max-w-[282px] h-[143px] object-cover object-top rounded-t-lg  bg-[#F0F2F8]" />
              )}
        </div>
        <div className="mt-[19px]">
          <p className="text-sm font-semibold leading-[16.8px] text-black-base truncate">
            {name}
          </p>
        </div>

        {!isPreview
          ? (
          <div className="flex justify-between mt-[24px]">
            {/* <Button
              className="text-[#0000FF] p-0 font-manrope font-medium text-[13px] leading-4"
              onClick={onSelect}
            >
              {t('toUse')}
            </Button> */}
            {/* <Badge colorScheme='gray'>{t('Shortly')}</Badge> */}
            {onPreview && (
              <Button
                className="z-0 cursor-pointer p-[5px]"
                onClick={(event) => {
                  onPreview()
                  event.stopPropagation()
                }}
              >
                {<Icons.Eye />}
              </Button>
            )}
          </div>
            )
          : null}
      </div>
    </motion.li>
  )
}
