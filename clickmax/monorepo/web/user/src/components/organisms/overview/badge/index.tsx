import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'

export const BadgeCommision = () => {
  const { t: translations } = useTranslation()
  const t = translations('Overview.Badge', { returnObjects: true })

  const { data: user } = useUserQuery()
  const { orgSlug } = useRouterHook()

  if (user?.access?.features?.plan_type === 'freemium') return

  return (
    <div className="pr-4 lg:pr-6">
      <Link
        to={`/${orgSlug}/products/affiliated`}
        className="relative inline-flex h-24 items-center justify-start gap-4 overflow-hidden rounded-3xl bg-[#1f2123] py-5 pr-6 pl-24 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.72)] outline outline-1 outline-[#3a3d41] outline-offset-[-1px]"
      >
        <div className="absolute top-0 left-0 h-24 w-80 bg-gradient-to-b from-[#3a3d41] to-[#3a3d4100]" />

        <Icons.Circle
          width={24}
          height={24}
          className="-top-0.5 absolute left-[3px] h-24 w-24 origin-top-left"
        />
        <div className="inline-flex flex-col items-start justify-center gap-3">
          <div className="z-50 justify-center font-bold text-[#f4f5f5] text-sm uppercase leading-none">
            {t.title}
          </div>
          <div className="z-50 justify-center text-center font-medium text-[#d4ff00] text-xs leading-none">
            {t.description}
          </div>
        </div>
        <div className="absolute top-[18px] left-[25px] flex items-center justify-start gap-2.5 rounded-[999px] bg-[#3a3d41] p-2.5 outline outline-1 outline-[#ffffff1a] outline-offset-[-1px]">
          <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-[999px] bg-[#d4ff00] shadow-[0px_0px_0px_1px_rgba(212,255,0,0.72)] outline outline-1 outline-[#3a3d41]">
            <Icons.ClickMaxV2Sm width={24} height={24} />
          </div>
        </div>
      </Link>
    </div>
  )
}
