import { Button } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Pages.NotFound', { returnObjects: true })
  const { data: user } = useUserQuery()
  const { orgSlug } = useRouterHook()

  const createPageUrl = user?.profile.template
    ? `/${orgSlug}/creator/pages/create-template`
    : `/${orgSlug}/creator/pages/templates`

  return (
    <EmptyState title={t.title}>
      <Button size="small" asChild className="flex items-center gap-3">
        <Link to={createPageUrl}>
          {t.create}

          <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
            <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
              <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
            </div>
          </div>
        </Link>
      </Button>
    </EmptyState>
  )
}
