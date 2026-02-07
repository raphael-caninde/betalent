import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import Icons from '@/components/atoms/icons'
import { openEditImageProfileModal } from '@/store/modals/open-modals'

interface AvatarSelectorProps {
  defaultAvatar: string
  userId: string
  fallback?: string
}

export default function AvatarSelector({ defaultAvatar = '', fallback = '' }: AvatarSelectorProps) {
  const { t: translations } = useTranslation()
  const t = translations('Profile.PersonalData', { returnObjects: true })

  const preventCache = Date.now()
  const previewData = defaultAvatar

  return (
    <div className="cm-box flex w-full flex-col flex-wrap items-center justify-center gap-4 border border-[#0000000d]">
      <div>
        <AvatarComponent
          src={`${previewData}?${preventCache}`}
          delayMs={600}
          fallback={fallback}
          className="h-[80px] min-h-full w-[80px] min-w-full"
        />
      </div>
      <Button
        variant="outlined"
        className="flex h-12 min-w-[338px] items-center justify-center gap-2 border border-white/70 bg-[#FFFFFF3D] text-neutral-900 text-sm"
        type="button"
        onClick={() => {
          void openEditImageProfileModal()
        }}
      >
        <Icons.UploadIcon className="stroke-text-neutral-900" />
        <span>{t.addImageCTA}</span>
      </Button>
    </div>
  )
}
