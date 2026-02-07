import { Button } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openCreateAutomationTemplateModal } from '@/store/modals/open-modals'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Automations.NotFound', { returnObjects: true })
  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()
  const { data: userData } = useUserQuery()

  return (
    <EmptyState title={t.title}>
      <Button
        size="small"
        className="flex items-center gap-3"
        onClick={() => {
          !userData?.profile.template &&
            void navigate({
              to: `/${orgSlug}/creator/automations/templates`,
            })
          userData?.profile.template && openCreateAutomationTemplateModal()
        }}
      >
        <div className="flex items-center gap-3">
          {t.create}

          <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
            <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
              <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
            </div>
          </div>
        </div>
      </Button>
    </EmptyState>
  )
}
