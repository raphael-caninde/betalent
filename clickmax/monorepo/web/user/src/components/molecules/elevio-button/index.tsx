import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Typography from '@/components/atoms/typography'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'

interface ElevioButtonProps {
  category: string
  className?: string
}

export default function ElevioButton({ category, className }: ElevioButtonProps) {
  const { t: translations } = useTranslation()
  const t = translations('Components.ElevioModal', { returnObjects: true })

  const { data } = useUserQuery()
  const profile = data

  if (!profile || typeof window === 'undefined') return <></>

  return (
    <a
      rel="noreferrer"
      href="https://clickmax.elevio.help/"
      target="_blank"
      className={cn(
        'btn btn-outlined mx-auto my-0 mt-20 flex w-max items-center justify-between gap-4 rounded-full',
        className,
      )}
    >
      <Icons.HelpCircle className="stroke-primary-900" />
      <Typography.Body size="sm">
        {t.body}
        {category}
      </Typography.Body>
    </a>
  )
}
