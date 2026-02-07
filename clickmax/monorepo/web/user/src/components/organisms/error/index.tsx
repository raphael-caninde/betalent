import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons/index'

type Props = {
  type: 'Error' | 'NotFound'
}

export function ErrorPage({ type }: Props) {
  const { t: translations } = useTranslation()
  const t = translations('ErrorPage', { returnObjects: true })

  return (
    <main className="m-auto flex w-full flex-wrap justify-center bg-[#f1f1f3] px-2 pt-8">
      <Icons.ClickmaxV2 width={200} />

      <div className="relative mt-[116px] flex w-full flex-col gap-4 pt-[100px] text-center">
        <p className="z-10 font-bold text-[#1c2024] text-[56px]">
          {t.Types[type as keyof typeof t.Types]?.title}
        </p>
        <p className="z-10 m-auto max-w-[685px] font-medium text-gray-700 text-xl">
          {t.Types[type as keyof typeof t.Types]?.description}
        </p>

        <div className="z-10 flex w-full flex-col items-center justify-center gap-8 pt-28">
          <Link to="/">
            <div className="flex items-center justify-center gap-2">
              <Icons.Home className="stroke-[#1c2024]" />
              <p className="font-semibold text-[#1c2024] text-sm">{t.initalPage}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex cursor-pointer items-center justify-center gap-2"
          >
            <Icons.Reload className="stroke-[#1c2024]" />
            <p className="font-semibold text-[#1c2024] text-sm">{t.retry}</p>
          </button>
          <a href="https://clickmax.elevio.help/pt-br">
            <div className="flex items-center justify-center gap-2">
              <Icons.HelpCircle className="stroke-[#1c2024]" />
              <p className="font-semibold text-[#1c2024] text-sm">{t.help}</p>
            </div>
          </a>
        </div>
      </div>
    </main>
  )
}
