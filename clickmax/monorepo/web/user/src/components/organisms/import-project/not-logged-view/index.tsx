import { Button } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'
import Footer from '../../auth/footer'
import LoginForm from '../../login-form'

const mockProjectData = {
  id: '1',
  name: 'Nômade Milionário - Funil Completo',
  goal: 'Neste projeto você encontrará todas as páginas, produtos e automações necessárias para vender seu curso sobre nomadismo digital.',
  category: 'Educação',
  owner: {
    firstName: 'André',
    lastName: 'Figueira',
    imageUrl: '/images/avatar-placeholder.png',
  },
  project: {
    imageIconUrl: '/images/clickmax-icon.png',
    imageCoverUrl: '/images/project-cover.png',
    name: 'Nômade',
  },
  funnels: {
    name: 'Funis',
    icon: <Icons.Funnelv2 stroke="#000" />,
    items: [
      {
        name: 'Funil de Lançamento - Lançamento Nômade Milionário (Mar 2024)',
      },
      {
        name: 'Funil de Desafio - Desafio 10K em 30 Dias (Out 2024)',
      },
    ],
  },
  pages: {
    name: 'Páginas',
    icon: <Icons.Browsers stroke="#000" />,
    items: [
      {
        name: 'Página de captura - Lançamento Nômade Milionário (Mar 2024)',
      },
      {
        name: 'Página de vendas - Desafio 10K em 30 Dias (Out 2024)',
      },
      {
        name: 'Página de obrigado - Desafio 10K em 30 Dias (Out 2024)',
      },
    ],
  },
  automations: {
    name: 'Fluxos de Mensagens',
    icon: <Icons.MessageTree stroke="#000" />,
    items: [
      {
        name: 'Fluxo de abandono - Lançamento Nômade Milionário (Mar 2024)',
      },
      {
        name: 'Fluxo de upsell - Desafio 10K em 30 Dias (Out 2024)',
      },
      {
        name: 'Fluxo de Boas vindas - Desafio 10K em 30 Dias (Out 2024)',
      },
    ],
  },
  products: {
    name: 'Produtos',
    icon: <IconPhosphor.Package size={24} />,
    items: [
      {
        name: 'Nômade Milionário (Anual)',
      },
      {
        name: 'LTV Booster',
      },
      {
        name: 'Clickmax Personal (Anual)',
      },
      {
        name: 'Clickmax Personal (Semestral)',
      },
      {
        name: 'Desafio 10K em 30 Dias (Anual)',
      },
    ],
  },
}

export default function NotLoggedView() {
  const navigation = useNavigate()
  const { t: translations } = useTranslation()
  const t = translations('Project.ImportSharedProject', { returnObjects: true })
  const data = mockProjectData

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-8 p-12">
      <Icons.ClickmaxV2 className="w-[150px]" />
      <div className="flex w-full flex-row gap-6">
        <div className="flex flex-1 flex-col items-center gap-6 px-8 py-8 sm:rounded-2xl sm:[background:_radial-gradient(100%_100%_at_0%_0%,_rgba(0,_174,_255,_0.04)_0%,_rgba(0,_174,_255,_0)_100%),_radial-gradient(100%_100%_at_100%_100%,_rgba(212,_255,_0,_0.12)_0%,_rgba(212,_255,_0,_0)_100%),_linear-gradient(0deg,_var(--neutrals-alpha-dark-alpha-dark-2,_rgba(0,_0,_0,_0.02)),_var(--neutrals-alpha-dark-alpha-dark-2,_rgba(0,_0,_0,_0.02)))]">
          <div className="flex flex-col gap-8">
            <div className="w-full">
              <div className="flex flex-col gap-3">
                <h1 className="w-full font-bold text-[40px] text-black-base leading-[48px]">
                  {data?.name || 'N/A'}
                </h1>

                <p className="w-full font-medium text-gray-500 text-lg leading-snug">
                  {data?.goal
                    ? data.goal
                    : 'Neste projeto você encontrará todas as páginas, produtos e automações necessárias para seu negócio digital.'}
                </p>
                <hr className="w-full border-[color:var(--neutrals-alpha-dark-alpha-dark-8,_rgba(0,_0,_0,_0.08))] border-t" />

                <div className="flex gap-1.5 md:gap-4">
                  <div className="relative flex max-h-fit min-h-10 w-16 items-center justify-center rounded-full bg-white p-2">
                    <AvatarComponent
                      src={
                        data?.project?.imageIconUrl ||
                        data?.project?.imageCoverUrl ||
                        data?.project?.name
                      }
                      fallback={data?.project?.name ?? ''}
                      delayMs={600}
                      fallbackClassName="text-white"
                      className="absolute left-1 flex max-h-8 min-h-8 min-w-8 max-w-8 items-center justify-center rounded-full border border-slate-300 bg-[#1C2024] font-bold text-lg uppercase"
                    />
                    <AvatarComponent
                      src={data?.owner?.imageUrl || ''}
                      fallback={data?.owner?.firstName[0] || ''}
                      delayMs={600}
                      className="absolute right-1 max-h-8 min-h-8 min-w-8 max-w-8 rounded-full border border-slate-300"
                    />
                  </div>
                  <div className="flex flex-col">
                    <p className="font-medium text-gray-500">Por</p>
                    <div className="flex flex-row items-center justify-center">
                      <p className="font-bold text-black-base">{data?.owner.firstName || 'N/A'}</p>
                      <div className="mx-3 h-2 w-2 rounded-full bg-gray-500" />
                      <p className="font-med1um text-gray-500">{data?.project.name || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <hr className="w-full border-[color:var(--neutrals-alpha-dark-alpha-dark-8,_rgba(0,_0,_0,_0.08))] border-t" />
              </div>
            </div>
            <img
              className="w-full rounded-2xl object-cover"
              src={'/images/import-workflow-v2.webp'}
              alt="Import Project"
            />
          </div>

          <p className="w-full font-bold text-black-base text-xl leading-[28px]">
            Conteúdo do projeto
          </p>

          <div
            className={cn('w-full rounded-[14px] bg-white shadow-card-lead-list backdrop-blur-sm')}
          >
            <div className="flex flex-col">
              <div className={cn('flex flex-col gap-1 bg-[#00000005] px-6 py-4')}>
                <div className={cn('flex items-center gap-2')}>
                  {mockProjectData.funnels.icon}
                  <h1 className={cn('text-wrap font-bold font-inter text-black-base text-xl')}>
                    {mockProjectData.funnels.name} ({mockProjectData.funnels.items.length})
                  </h1>
                </div>
              </div>

              <div className="flex flex-col p-6">
                {mockProjectData.funnels.items.map((item, index) => (
                  <div key={index}>
                    <div
                      key={index}
                      className={cn('flex flex-col gap-2 bg-[#00000005] px-7', {
                        'rounded-t-lg': index === 0 && mockProjectData.funnels.items.length > 1,
                        'rounded-b-lg':
                          index === mockProjectData.funnels.items.length - 1 &&
                          mockProjectData.funnels.items.length > 1,
                        'rounded-lg': mockProjectData.funnels.items.length === 1,
                      })}
                    >
                      <p className="py-4 font-bold text-black-base text-lg">{item.name}</p>
                    </div>
                    {index !== mockProjectData.funnels.items.length - 1 && (
                      <hr className="w-full border-gray-200" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className={cn('w-full rounded-[14px] bg-white shadow-card-lead-list backdrop-blur-sm')}
          >
            <div className="flex flex-col">
              <div className={cn('flex flex-col gap-1 bg-[#00000005] px-6 py-4')}>
                <div className={cn('flex items-center gap-2')}>
                  {mockProjectData.pages.icon}
                  <h1 className={cn('text-wrap font-bold font-inter text-black-base text-xl')}>
                    {mockProjectData.pages.name} ({mockProjectData.pages.items.length})
                  </h1>
                </div>
              </div>

              <div className="flex flex-col p-6">
                {mockProjectData.pages.items.map((item, index) => (
                  <div key={index}>
                    <div
                      key={index}
                      className={cn('flex flex-col gap-2 bg-[#00000005] px-7', {
                        'rounded-t-lg': index === 0 && mockProjectData.pages.items.length > 1,
                        'rounded-b-lg':
                          index === mockProjectData.pages.items.length - 1 &&
                          mockProjectData.pages.items.length > 1,
                        'rounded-lg': mockProjectData.pages.items.length === 1,
                      })}
                    >
                      <p className="py-4 font-bold text-black-base text-lg">{item.name}</p>
                    </div>
                    {index !== mockProjectData.pages.items.length - 1 && (
                      <hr className="w-full border-gray-200" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className={cn('w-full rounded-[14px] bg-white shadow-card-lead-list backdrop-blur-sm')}
          >
            <div className="flex flex-col">
              <div className={cn('flex flex-col gap-1 bg-[#00000005] px-6 py-4')}>
                <div className={cn('flex items-center gap-2')}>
                  {mockProjectData.automations.icon}
                  <h1 className={cn('text-wrap font-bold font-inter text-black-base text-xl')}>
                    {mockProjectData.automations.name} ({mockProjectData.automations.items.length})
                  </h1>
                </div>
              </div>

              <div className="flex flex-col p-6">
                {mockProjectData.automations.items.map((item, index) => (
                  <div key={index}>
                    <div
                      key={index}
                      className={cn('flex flex-col gap-2 bg-[#00000005] px-7', {
                        'rounded-t-lg': index === 0 && mockProjectData.automations.items.length > 1,
                        'rounded-b-lg':
                          index === mockProjectData.automations.items.length - 1 &&
                          mockProjectData.automations.items.length > 1,
                        'rounded-lg': mockProjectData.automations.items.length === 1,
                      })}
                    >
                      <p className="py-4 font-bold text-black-base text-lg">{item.name}</p>
                    </div>
                    {index !== mockProjectData.automations.items.length - 1 && (
                      <hr className="w-full border-gray-200" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className={cn('w-full rounded-[14px] bg-white shadow-card-lead-list backdrop-blur-sm')}
          >
            <div className="flex flex-col">
              <div className={cn('flex flex-col gap-1 bg-[#00000005] px-6 py-4')}>
                <div className={cn('flex items-center gap-2')}>
                  {mockProjectData.products.icon}
                  <h1 className={cn('text-wrap font-bold font-inter text-black-base text-xl')}>
                    {mockProjectData.products.name} ({mockProjectData.products.items.length})
                  </h1>
                </div>
              </div>

              <div className="flex flex-col p-6">
                {mockProjectData.products.items.map((item, index) => (
                  <div key={index}>
                    <div
                      key={index}
                      className={cn('flex flex-col gap-2 bg-[#00000005] px-7', {
                        'rounded-t-lg': index === 0 && mockProjectData.products.items.length > 1,
                        'rounded-b-lg':
                          index === mockProjectData.products.items.length - 1 &&
                          mockProjectData.products.items.length > 1,
                        'rounded-lg': mockProjectData.products.items.length === 1,
                      })}
                    >
                      <p className="py-4 font-bold text-black-base text-lg">{item.name}</p>
                    </div>
                    {index !== mockProjectData.products.items.length - 1 && (
                      <hr className="w-full border-gray-200" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="h-full items-center justify-center rounded-2xl border border-white border-solid bg-[#F1F3F4] p-6 shadow-base">
          <div className="flex max-w-[480px] flex-col flex-wrap gap-8 rounded-2xl border border-white border-solid bg-[#fbfafc] px-6 py-8 shadow-base">
            <div className="flex flex-col gap-3">
              <h2 className="font-bold text-black-base text-lg">{t.title}</h2>
              <p className="text-center font-medium text-gray-500 text-sm">{t.subtitle}</p>
            </div>
            <Button
              className="max-w-full py-4"
              onClick={() => {
                void navigation({ to: '/import/project/plans' })
              }}
            >
              {t.createProject}
            </Button>
          </div>
          <LoginForm />
        </div>
      </div>

      <Footer className="justify-center sm:mt-0" />
    </div>
  )
}
