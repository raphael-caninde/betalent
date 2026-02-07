import * as Icon from '@/shared/ui/icons'

const listSafeBuyItems = [
  {
    icon: <Icon.ShieldCheck />,
    text: 'Compra',
    textStrong: '100% segura',
  },
  {
    icon: <Icon.FingerprintCheck />,
    text: 'Privacidade',
    textStrong: 'Protegida',
  },
  {
    icon: <Icon.ShieldProtect />,
    text: 'Site seguro',
    textStrong: 'ssl certificado',
  },
]

export const SafeBuy = () => {
  return (
    <div className="flex flex-wrap justify-between gap-2">
      {listSafeBuyItems.map(({ icon, textStrong, text }) => (
        <div className="flex flex-col items-center gap-2 md:flex-row" key={text}>
          {icon}

          <div className="flex flex-col items-center gap-1 md:items-start">
            <p className="font-manrope font-medium text-[#047857] text-[8px] uppercase leading-[150%] sm:text-xs">
              {text}
            </p>
            <p className="font-bold font-manrope text-[#047857] text-[8px] uppercase leading-[150%] sm:text-xs">
              {textStrong}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
