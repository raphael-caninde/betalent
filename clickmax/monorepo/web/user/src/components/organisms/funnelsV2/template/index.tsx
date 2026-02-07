import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'

type Template = {
  id: number
  title: string
  price?: string
  free: boolean
}

export default function Template() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Template', { returnObjects: true })

  const { templateId } = useRouterHook()

  const templates = [
    {
      id: 1,
      title: 'Fitness moderno',
      free: true,
    },
    {
      id: 2,
      title: 'Magneto',
      free: true,
    },
    {
      id: 3,
      title: 'Pack salão de beleza',
      free: true,
    },
    {
      id: 1,
      title: 'Pack salão de beleza',
      free: true,
    },
    {
      id: 1,
      title: 'Fitness moderno',
      price: 'R$ 22',
      free: true,
    },
    {
      id: 1,
      title: 'Maratona de Marketing',
      free: true,
    },
    {
      id: 1,
      title: 'Fitness moderno',
      price: 'R$ 22',
      free: true,
    },
    {
      id: 1,
      title: 'Pack salão de beleza',
      free: true,
    },
    {
      id: 1,
      title: 'Fitness moderno',
      price: 'R$ 22',
      free: true,
    },
    {
      id: 1,
      title: 'Pack salão de beleza',
      free: true,
    },
  ]

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-10 px-6 py-4">
          <div className="flex flex-col gap-8">
            <div className="flex items-center gap-2">
              <div className="h-8 min-h-8 w-8 min-w-8 overflow-hidden rounded-full bg-[#F0F2F8]">
                <img src="" alt="" className="h-full w-full rounded-full" />
              </div>

              <span className="font-manrope font-medium text-[#363940] text-sm leading-tight">
                {t.createdBy.replace('{name}', 'Clickmax')}
              </span>
            </div>

            <span className="font-manrope font-semibold text-[#363940] text-base leading-tight">
              {t.totalStep.replace('{count}', '5')}
            </span>

            <p className="font-manrope font-medium text-[#363940] text-sm leading-snug">
              Páginas de registro, confirmação e agradecimento, incluindo elementos para destacar os
              benefícios do webinar
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-manrope font-medium text-[#7A8696] text-xs leading-snug line-through">
              {t.off.replace('{price}', 'R$ 45')}
            </span>
            <span className="font-manrope font-semibold text-2xl text-[#363940] leading-tight tracking-tight">
              {t.CategoryLabel.Basic.title}
            </span>
          </div>

          <div className="h-px w-full bg-[#D7DDE6]" />

          <div className="flex flex-col gap-2">
            <span className="font-manrope font-semibold text-[#363940] text-base leading-tight">
              {t.category}
            </span>
            <span className="font-manrope font-medium text-[#363940] text-sm leading-tight">
              {templateId}
            </span>
          </div>
        </div>
        <img
          src=""
          alt="Imagem Funil"
          className="h-auto min-h-[358px] w-full max-w-[754px] rounded-[24px] bg-[#F0F2F8]"
        />
      </div>

      <div className="flex flex-col gap-10 py-4">
        <span className="ml-6 font-bold font-plus-jakarta-sans text-[#363940] text-[32px] leading-tight tracking-tight">
          {t.choseTemplate}
        </span>

        <div className="grid grid-cols-4 gap-5">
          {templates.map((template) => (
            <div
              key={template.id}
              className="relative z-[1] flex flex-col gap-5 rounded-[16px] bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-6 shadow-[0px_0px_5px_3.5px_rgba(0,0,0,0.05)] after:absolute after:inset-0 after:z-[0] after:bg-[radial-gradient(rgba(212,255,0,0.12),_transparent)]"
            >
              <div className="z-[1] flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <span className="overflow-hidden text-ellipsis font-manrope font-semibold text-[#363940] text-lg leading-tight tracking-tight">
                    {template.title}
                  </span>

                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                      {template.price && (
                        <span className="font-manrope font-medium text-[#363940]/50 text-xs leading-snug tracking-tight line-through">
                          {template.price}
                        </span>
                      )}
                      {template?.free && (
                        <span className="font-bold font-manrope text-[#363940] text-xs uppercase leading-snug tracking-tight">
                          {t.CategoryLabel.Basic.title}
                        </span>
                      )}
                    </div>

                    <div className="flex rounded-[6px] bg-[#FFF9EA] p-2">
                      <IconsAtoms.Premium />
                    </div>
                  </div>
                </div>
                <div className="h-auto min-h-[264px] w-full overflow-hidden rounded-[16px] bg-[#F0F2F8]">
                  <img src="" alt="" className="h-full w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
