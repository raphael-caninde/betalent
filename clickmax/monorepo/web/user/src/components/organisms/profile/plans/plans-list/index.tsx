import { Button } from '@clickmax/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

type PlanId = 'free' | 'personal' | 'business' | 'enterprise'

const plans: {
  id: PlanId
  name: string
  description: string
  features: (string | { text: string; badge: { label: string; type: 'default' | 'info' } })[]
  isCurrent?: boolean
  actionLabel: string
  disabled?: boolean
}[] = [
  {
    id: 'free',
    name: 'Gratuito',
    description: 'Ideal para quem quer começar a vender como nunca vendeu antes',
    features: ['1 Projeto', '1 Produto', '2 Orderbumps', '1 Upsell', '1 Funil', '4 Páginas'],
    isCurrent: true,
    actionLabel: 'Seu plano atual',
    disabled: true,
  },
  {
    id: 'personal',
    name: 'Personal',
    description: 'Ideal para quem quer começar a vender como nunca vendeu antes',
    features: [
      '1 projeto',
      { text: 'Funis', badge: { label: 'Ilimitados', type: 'default' } },
      { text: 'Páginas', badge: { label: 'Ilimitados', type: 'default' } },
      {
        text: 'Proteção de links (Cloackers)',
        badge: { label: 'Ilimitados', type: 'default' },
      },
      { text: 'Produtos', badge: { label: 'Ilimitados', type: 'default' } },
      'Templates de Páginas e Funis',
      'Compartilhamento de Funis',
      'Até 5.000 contatos',
      'Envio de E-mails',
    ],
    actionLabel: 'Mudar para este plano',
  },
  {
    id: 'business',
    name: 'Business',
    description: 'Ideal para quem já vende e quer impulsionar suas vendas',
    features: [
      { text: 'Projetos', badge: { label: 'Ilimitados', type: 'default' } },
      { text: 'Funis', badge: { label: 'Ilimitados', type: 'default' } },
      { text: 'Páginas', badge: { label: 'ilimitadas', type: 'default' } },
      {
        text: 'Proteção de links (Cloackers)',
        badge: { label: 'Ilimitados', type: 'default' },
      },
      { text: 'Produtos', badge: { label: 'Ilimitados', type: 'default' } },
      'Templates de Páginas e Funis',
      'Compartilhamento de Funis',
      'Até 15.000 contatos',
      'Envio de E-mails',
      { text: 'Mensagens de WhatsApp', badge: { label: 'BETA', type: 'info' } },
      { text: 'Mensagens de Telegram', badge: { label: 'BETA', type: 'info' } },
    ],
    actionLabel: 'Mudar para este plano',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Ideal para quem quer escalar ao infinito e além',
    features: [
      { text: 'Projetos', badge: { label: 'Ilimitados', type: 'default' } },
      { text: 'Funis', badge: { label: 'Ilimitados', type: 'default' } },
      { text: 'Páginas', badge: { label: 'ilimitadas', type: 'default' } },
      {
        text: 'Proteção de links (Cloackers)',
        badge: { label: 'Ilimitados', type: 'default' },
      },
      { text: 'Produtos', badge: { label: 'Ilimitados', type: 'default' } },
      'Templates de Páginas e Funis',
      'Compartilhamento de Funis',
      'Até 15.000 contatos',
      'Envio de E-mails',
      { text: 'Mensagens de WhatsApp', badge: { label: 'BETA', type: 'info' } },
      { text: 'Mensagens de Telegram', badge: { label: 'BETA', type: 'info' } },
    ],
    actionLabel: 'Falar com nossa equipe',
  },
]

const prices: Record<'monthly' | 'annual', Record<PlanId, string>> = {
  monthly: {
    free: 'R$0',
    personal: 'R$297',
    business: 'R$597',
    enterprise: 'Plano personalizado',
  },
  annual: {
    free: 'R$0',
    personal: 'R$197',
    business: 'R$479',
    enterprise: 'Plano personalizado',
  },
}

const links: Record<'monthly' | 'annual', Record<PlanId, string>> = {
  monthly: {
    free: '',
    personal: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-personal-monthly`,
    business: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-business-monthly`,
    enterprise:
      'https://docs.google.com/forms/d/13cnQpwchZ3qFP1smYljKurGgk5fjM9B-e9USYs9X34U/preview',
  },
  annual: {
    free: '',
    personal: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-personal-anual`,
    business: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-business-anual`,
    enterprise:
      'https://docs.google.com/forms/d/13cnQpwchZ3qFP1smYljKurGgk5fjM9B-e9USYs9X34U/preview',
  },
}

export default function PlansList() {
  const { t: translations } = useTranslation()

  const t = translations('ExceededModal', { returnObjects: true })

  const [planType, setPlanType] = useState<'monthly' | 'annual'>('annual')

  return (
    <div className="cm-box flex w-full flex-col gap-11 shadow-box-shadow">
      <div className="flex max-w-[450px] flex-col gap-6">
        <p className="cm-box-title font-bold">Planos</p>
        <p className="cm-box-item-subtitle">
          Faça um upgrade agora para aproveitar todos os benefícios Clickmax!
        </p>
      </div>

      <div className="m-auto flex w-full max-w-[576px] justify-between rounded-full bg-[#EFEFF0] p-2">
        <button
          type="button"
          onClick={() => setPlanType('monthly')}
          className={cn(
            'flex w-full items-center justify-center rounded-full py-2 font-medium text-gray-500 text-sm',
            planType === 'monthly' && 'bg-[#313335] text-white',
          )}
        >
          {t.Body.monthly}
        </button>
        <button
          type="button"
          onClick={() => setPlanType('annual')}
          className={cn(
            'flex w-full items-center justify-end gap-8 rounded-full p-1 font-medium text-gray-500 text-sm',
            planType === 'annual' && 'bg-[#3A3D41] text-white',
          )}
        >
          {t.Body.yearly}
          <span
            className={cn(
              'flex items-center justify-center rounded-full bg-white/15 px-4 py-2 font-medium text-[#DDFC68] text-sm',
              planType === 'monthly' && 'bg-[#DDFC68] text-[#313335]',
            )}
          >
            {t.Body.save}
          </span>
        </button>
      </div>

      <div className="mt-16 flex flex-wrap justify-between">
        {plans.map((plan) => {
          const price = prices[planType][plan.id]
          const link = links[planType][plan.id]

          return (
            <div
              key={plan.id}
              className={cn(
                'custom-gradient-bg relative flex w-full max-w-[353px] flex-col rounded-2xl border p-0.5',
                plan.isCurrent && 'rounded-t-none border-t-0',
              )}
            >
              {plan.isCurrent && (
                <span className="-top-[75px] -left-[1px] absolute w-[100.5%] rounded-t-3xl border border-b-0 bg-[#E1F6FF] px-10 py-6 font-bold font-plus-jakarta-sans text-[#065BA5] text-xl">
                  Seu plano atual
                </span>
              )}
              <div
                className={cn(
                  'flex w-full flex-col gap-4 rounded-3xl rounded-t-2xl bg-[#FAFAFA] p-10',
                  plan.isCurrent && 'rounded-t-none',
                )}
              >
                <h4 className="font-bold font-plus-jakarta-sans text-[#1F2123] text-[32px]">
                  {plan.name}
                </h4>
                <p className="font-medium text-[#989EA4] text-base">{plan.description}</p>
                {plan.name === 'Enterprise' ? (
                  <p className="pt-[30px] pb-14 font-normal font-plus-jakarta-sans text-2xl text-[#565C61] leading-none">
                    Plano personalizado
                  </p>
                ) : (
                  <div className="flex items-end py-4 pb-11">
                    <p className="font-normal font-plus-jakarta-sans text-5xl text-[#565C61] leading-none">
                      {price}
                    </p>
                    <p className="font-inter font-medium text-[#989EA4] text-base">
                      {plan.name === 'Gratuito' ? '/por tempo ilimitado' : '/mês'}
                    </p>
                  </div>
                )}
                {plan.id === 'free' ? (
                  <Button
                    size="small"
                    disabled={plan.disabled}
                    variant={plan.name === 'Enterprise' ? 'ghost' : 'solid'}
                    className="flex min-w-full items-center gap-4"
                  >
                    <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                      {plan.actionLabel}
                    </p>
                    <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]' />
                  </Button>
                ) : (
                  <Button
                    size="small"
                    asChild
                    disabled={plan.disabled}
                    variant={plan.name === 'Enterprise' ? 'ghost' : 'solid'}
                  >
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-full items-center gap-4"
                    >
                      <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                        {plan.actionLabel}
                      </p>
                      <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]' />
                    </a>
                  </Button>
                )}
              </div>

              <ul className="flex flex-col items-start gap-6 p-10 font-inter font-medium text-[#565C61] text-base">
                {plan.features.map((item, index) =>
                  typeof item === 'string' ? (
                    <li key={index}>{item}</li>
                  ) : (
                    <li key={index} className="flex items-center gap-2">
                      {item.text}
                      {typeof item.badge === 'object' && (
                        <span
                          className={`rounded-full px-3 py-1 font-bold text-xs ${
                            item.badge.type === 'info'
                              ? 'bg-[#D1EAFF] text-[#0B4F6C]'
                              : 'bg-[#DDFC68] text-[#1F2123]'
                          }`}
                        >
                          {item.badge.label}
                        </span>
                      )}
                    </li>
                  ),
                )}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}
