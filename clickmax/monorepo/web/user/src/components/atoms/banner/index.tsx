import { useTranslation } from 'react-i18next'
import { useUserQuery } from '@/services/user/use-user-query'

export default function Banner() {
  const { t: translations } = useTranslation()
  const { data: profile } = useUserQuery()
  const t = translations('Banner', {
    returnObjects: true,
  })

  return (
    <div className="flex items-center justify-center bg-[#FAFAFA] p-4">
      <div className="flex items-center gap-2 text-center">
        <p className="font-medium text-[#989EA4] text-xs">
          {t.Maintenance.title}

          <a
            target="_blank"
            rel="noreferrer"
            href={`https://wa.me/5531995418841?text=${t.Maintenance.whatsapp.replace('{email}', profile?.profile.email ?? '').replace('{name}', `${profile?.profile.firstName} ${profile?.profile.lastName}`)}`}
            className="ml-1 font-medium text-[#00AEFF] text-xs"
          >
            {t.Maintenance.action}
          </a>
        </p>
      </div>
    </div>
  )
}
