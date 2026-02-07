import type { GetProjectDetails2xxMainOffer } from '@clickmax/admin-sdk'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/shared/lib/formatters'
import { Comission } from '@/shared/ui/icons'

interface CommissionDetailProps {
  details: {
    label: string
    value: string
  }[]
}

export const CommissionDetail = ({ details }: CommissionDetailProps) => {
  return (
    <>
      {details.map((detail, index) => (
        <div key={index} className="flex flex-col">
          <p className="font-semibold text-[9px] text-gray-500 capitalize">{detail.label}</p>
          <p
            className={cn(
              'font-medium text-[12px] text-black-base',
              index === details.length - 1 && 'text-[#009F23]',
            )}
          >
            {detail.value}
          </p>
        </div>
      ))}
    </>
  )
}

interface CommissionsCardProps {
  offers?: GetProjectDetails2xxMainOffer[]
}

export const CommissionsCard = ({ offers }: CommissionsCardProps) => {
  const types = {
    course: 'Curso',
    event: 'Evento',
    mentorship: 'Mentoria',
    consultancy: 'Consultoria',
    ebook: 'E-book',
    community: 'Comunidade',
    physical: 'Produto Físico',
    services: 'Serviços',
    software: 'Software',
    other: 'Outro',
  }

  const comissions =
    offers?.map((offer) => ({
      details: [
        { label: types[offer?.type], value: offer?.name },
        { label: 'Valor', value: formatCurrency(offer?.price || 0, 'BRL') },
        { label: 'Comissão', value: `${offer?.commission || 0}%` },
        {
          label: 'Afiliado recebe',
          value: formatCurrency(((offer?.price || 0) * (offer?.commission || 0)) / 100, 'BRL'),
        },
      ],
    })) || []

  const totalCommission =
    offers?.reduce((total, offer) => {
      const affiliateEarnings = ((offer?.price || 0) * (offer?.commission || 0)) / 100
      return total + affiliateEarnings
    }, 0) || 0

  return (
    <div className="max-w-[537px] rounded-xl bg-gray-100 p-6">
      <div className="flex items-center gap-2">
        <Comission className="text-gray-500" />
        <p className="font-semibold text-gray-500 text-sm">Comissões dos produtos deste projeto</p>
      </div>
      <div className="mt-6 grid grid-cols-4 gap-4 border-gray-300 border-b pb-6">
        {comissions.map((comission, index) => (
          <CommissionDetail key={index} details={comission.details} />
        ))}
      </div>
      <p className="mt-6 text-center font-medium text-[#000000] text-[12px]">
        A comissão pode ser de até{' '}
        <span className="text-[#009F23]">{formatCurrency(totalCommission, 'BRL')}</span>
      </p>
    </div>
  )
}
