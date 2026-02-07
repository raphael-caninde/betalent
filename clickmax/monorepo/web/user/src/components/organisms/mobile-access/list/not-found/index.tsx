import { Button } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('ConnectApp.NotFound', { returnObjects: true })
  const tCreate = translations('ConnectApp', { returnObjects: true })
  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  return (
    <EmptyState title={t.title} subtitle={t.subtitle} showImage={false}>
      <Button
        size="small"
        className="flex items-center gap-3"
        onClick={() =>
          void navigate({
            to: `/${orgSlug}/settings/mobile-access/create`,
          })
        }
      >
        <div className="flex items-center gap-3">
          {tCreate.button}

          <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
            <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
              <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
            </div>
          </div>
        </div>
      </Button>
    </EmptyState>
  )
}
