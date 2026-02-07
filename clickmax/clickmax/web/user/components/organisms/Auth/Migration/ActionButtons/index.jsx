'use client'

import { Button } from '@/components/atoms'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

export default function ActionButtons () {
  const t = useTranslations('Migration.ActionButtons')
  const router = useRouter()

  return (
    <div className='flex gap-6 max-sm:flex-col'>
      <Button className='btn-primary w-full' onClick={() => router.push('/login')}>{t('login')}</Button>
      <Button className='btn-outlined w-full' onClick={() => router.push('/forgot-password')}>{t('forgotPassword')}</Button>
    </div>
  )
}
