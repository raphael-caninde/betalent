import { Button } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'

export default function Templates() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Templates', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const funnelTemplates = [
    {
      id: 1,
      title: 'Funis de Leads',
      type: 'leads',
      funnels: [
        {
          id: 1,
          title: 'Funil de Newsletter',
          description:
            'Gere leads através de um conteúdo de valor que pode ser enviado por email periodicamente para os seus contatos.',
          stages: 3,
        },
        {
          id: 2,
          title: 'Funil de Isca',
          description:
            'Disponibilize gratuitamente um material de valor como um E-Book, Checklist ou template e gere leads qualificados.',
          stages: 5,
        },
        {
          id: 3,
          title: 'Funil de Follow-up',
          description:
            'Envie mensagens automáticas para seus novos leads, proporcionando uma calorosa recepção e aumentando a conscientização sobre você e seus produtos.',
          stages: 7,
        },
      ],
    },
    {
      id: 2,
      title: 'Funis de Vendas',
      type: 'sales',
      funnels: [
        {
          id: 1,
          title: 'Funil de VSL',
          description:
            'Use um vídeo de vendas para apresentar seu produto em detalhes, gerar desejo no seu cliente e vender o seu produto.',
          stages: 5,
        },
        {
          id: 2,
          title: 'Funil Tripwire',
          description:
            'Converta seus leads em clientes rapidamente através de uma oferta irresistível de baixo custo.',
          stages: 4,
        },
        {
          id: 3,
          title: 'Funil de Upsell e Downsell',
          description:
            'Aumente seu LTV adicionando múltiplas ofertas após o cliente realizar a compra do seu produto principal.',
          stages: 9,
        },
        {
          id: 4,
          title: 'Funil de E-Mail',
          description:
            'Adicione uma sequência poderosa de emails para aquecer seus leads e prepará-los para compra.',
          stages: 7,
        },
      ],
    },
    {
      id: 3,
      title: 'Funis de Vendas',
      type: 'sales',
      funnels: [
        {
          id: 1,
          title: 'Funil de Webinário',
          description:
            'Gere leads convidando as pessoas para participar de um evento online gratuito com você.',
          stages: 5,
        },
        {
          id: 2,
          title: 'Funil Webinário Pago',
          description:
            'Faça um evento online pago para aumentar o comparecimento das pessoas e aumentar sua taxa de conversão em vendas.',
          stages: 4,
        },
        {
          id: 3,
          title: 'Funil de Exposição',
          description:
            'Crie um evento de múltiplos dias para transformar curiosos e clientes fãs prontos para comprar todos os seus produtos.',
          stages: 6,
        },
        {
          id: 4,
          title: 'Funil de Desafio',
          description:
            'Crie desafios de 5 a 21 dias para incentivar o seu lead a conseguir a sua primeira vitória. Após isso, ele estará pronto para seguir a jornada com você no seu produto principal.',
          stages: 3,
        },
      ],
    },
    {
      id: 3,
      title: 'Funis de High Ticket',
      type: 'sales',
      funnels: [
        {
          id: 1,
          title: 'Funil de Aplicação',
          description:
            'Faça as pessoas aplicarem para participar da sua mentoria ou contratar os seus serviços.',
          stages: 4,
        },
        {
          id: 2,
          title: 'Empilhamento de Funil',
          description:
            'Encadeie uma sequência de ofertas que são oferecidas em diferentes momentos de forma automática.',
          stages: 20,
        },
      ],
    },
  ] as const

  return (
    <div className="flex w-full flex-col items-center gap-6">
      {funnelTemplates?.map((template) => (
        <div
          className='relative rounded-[32px] bg-[radial-gradient(rgba(0,174,255,0.04),_transparent)] shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] before:absolute before:inset-[1px] before:rounded-[32px] before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_transparent,_rgba(0,_0,_0,_0.05))_border-box] before:[mask-composite:_exclude]'
          key={template.id}
        >
          <div className="flex flex-col gap-4 rounded-[32px] p-6">
            <span className="font-bold font-plus-jakarta-sans text-2xl text-[#565c61] leading-tight tracking-tight">
              {template.title}
            </span>

            <div className="grid grid-cols-4 gap-6">
              {template.funnels.map((subtemplate) => (
                <div
                  className="relative z-[1] flex rounded-[24px] bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] shadow-[0px_0px_0px_3.5px_rgba(0,0,0,0.05)] after:absolute after:inset-0 after:z-[0] after:bg-[radial-gradient(rgba(212,255,0,0.12),_transparent)]"
                  key={subtemplate.id}
                >
                  <div className="z-[1] flex h-full flex-col justify-between gap-11 p-6">
                    <div className="flex flex-col gap-[22px]">
                      <div className="flex items-center gap-2">
                        <div className="rounded-full bg-[#000000]/[.02] p-2 text-[#313335]">
                          <Icons.News />
                        </div>
                        <span className="!leading-snug font-plus-jakarta-sans font-semibold text-[#1F2123] text-lg">
                          {subtemplate.title}
                        </span>
                      </div>

                      <p className="font-inter font-normal text-[#989EA4] text-xs leading-tight tracking-tight">
                        {subtemplate.description}
                      </p>

                      <span className="font-inter font-semibold text-[#565C61] text-[10px] leading-normal tracking-wider">
                        {t.totalStep.replace('{count}', subtemplate.stages.toString())}
                      </span>
                    </div>

                    <Link to={`/${orgSlug}/creator/funnels/templates/${subtemplate.title}`}>
                      <Button size="small" variant="outlined" className="min-w-full">
                        {t.select}
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      <div className="flex flex-col items-center gap-4">
        <span className="text-center font-inter font-normal text-[#989ea4] text-xs">
          {t.noMore}
        </span>

        <Button
          size="small"
          variant="outlined"
          asChild
          className="flex min-w-full items-center gap-3"
        >
          <div>
            {t.create}

            <IconsAtoms.ArrowRight className="h-3 w-3 stroke-[#1f2123] transition-colors" />
          </div>
        </Button>
      </div>
    </div>
  )
}
