import { Button } from '@clickmax/ui'

const events = [
  {
    id: 'orenascimentodainternet',
    logo: '/images/dashboard/orenascimentodainternet.webp',
    background: '/images/dashboard/bg-orenascimentodainternet.webp',
    name: 'O Renascimento da Internet',
    content: (
      <div className="flex flex-col gap-3">
        <span className="font-extrabold font-plus-jakarta-sans text-[#FCFCFD] text-base">
          $10.000 Dólares por mês, sem mostrar o rosto, usando máquinas inteligentes...
        </span>
        <p className="font-inter font-normal text-[#D9D9E0] text-xs leading-tight">
          O jogo ACABOU para 99% das pessoas... Em 1 ano o mundo estará dividido entre os DONOS da
          Internet e os ESCRAVOS dela. E adivinha? Você já está ATRASADO
        </p>
      </div>
    ),
    href: 'https://www.orenascimentodainternet.com.br',
    date: 'DE 3 A 5 DE JUNHO',
    color: '#E73E00',
    colorOpacity: '#e73e002a',
  },
  {
    id: 'desafio100k',
    logo: '/images/dashboard/desafio100k.svg',
    background: '/images/dashboard/bg-desafio100k.png',
    name: 'Desafio 100K',
    content: (
      <div className="flex flex-col gap-3">
        <p className="font-normal font-plus-jakarta-sans text-[#D9D9E0] text-sm leading-tight">
          A jornada para faturar <span className="font-extrabold text-white">R$100.000</span> com
          uma estratégia ridiculamente simples, mas que funciona. Você está pronto para o desafio?
        </p>
      </div>
    ),
    href: 'https://www.odesafio100k.com.br/desafio?utm_source=clickmax&utm_campaign=odesafio100k&utm_medium=clickmax_dashboard&utm_content=banner-odesafio100k&utm_term=organico',
    date: 'INSCRIÇÕES ATÉ 7 DE JULHO',
    color: '#35CA5C',
    colorOpacity: '#35CA5C2a',
  },
]

export function Banner() {
  const event = events.find((event) => event.id === 'desafio100k')

  return (
    <div
      style={
        {
          '--event-bg': `url(${event?.background})`,
          '--event-color': event?.color,
          '--event-color-opacity': event?.colorOpacity,
        } as React.CSSProperties
      }
      className="flex w-full p-4 lg:max-w-96 lg:p-6 lg:pl-0"
    >
      <div
        style={{
          backgroundImage: `url(${event?.background})`,
        }}
        className="relative flex w-full flex-col justify-between gap-32 self-stretch overflow-hidden rounded-xl bg-[#1C2024] bg-contain bg-top bg-no-repeat shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]"
      >
        <div className="flex items-center justify-between px-5 py-8">
          <img className="h-auto max-w-[170px]" src={event?.logo} alt={event?.name} />

          <div className="inline-flex items-center justify-center gap-2 rounded-[122px] bg-[#252A2E]/90 py-1 pr-1 pl-3 shadow-[inset_1px_1.5px_0px_0px_rgba(65,72,80,0.70)] outline outline-1 outline-[#464B50] outline-offset-[-1px]">
            <span className="font-medium font-plus-jakarta-sans text-[#F0F0F3] text-xs">
              Thiago Finch
            </span>
            <img className="h-6 w-6" src="/images/dashboard/thiago-finch.webp" alt="Thiago Finch" />
          </div>
        </div>

        <div className="inline-flex w-full flex-col items-start justify-center gap-6 overflow-hidden rounded-t-3xl rounded-b-xl bg-[#1C2024]/50 p-7 outline outline-[#434950] outline-[1.50px] outline-offset-[-1.50px] backdrop-blur-lg">
          <div className="flex items-center gap-2">
            <div className="h-2 min-w-2 animate-pulse rounded-full bg-[--event-color] outline outline-[--event-color-opacity]" />

            <span className="font-bold font-inter text-[#FCFCFD] text-xs leading-tight">
              <span className="text-[--event-color]">PARTICIPE AGORA:</span> {event?.date}
            </span>
          </div>

          {event?.content}

          <Button
            size="small"
            variant="outlined"
            asChild
            className="flex w-full max-w-full px-6 sm:max-w-max"
          >
            <a target="_blank" href={event?.href} rel="noreferrer">
              <span className="mx-auto flex-1 text-center">Faça sua inscrição gratuitamente!</span>
            </a>
          </Button>
        </div>
      </div>
    </div>
  )
}
