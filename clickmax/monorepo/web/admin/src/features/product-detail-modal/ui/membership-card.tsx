import type { GetProduct2xxDeliverablesItem } from '@clickmax/admin-sdk'
import { Button } from '@clickmax/ui'
import { formatFileSize } from '@/shared/lib/format-file-size'

export const MembershipCard = (data: GetProduct2xxDeliverablesItem) => {
  if (data.category !== 'file') return null
  return (
    <div className="flex w-full flex-row justify-between rounded-2xl bg-[#fff] px-4 py-7">
      <div className="flex flex-row gap-7">
        {data.type === 'image' && data.url && (
          <img
            alt={data.title}
            src={data.url}
            className="w-full max-w-[126px] rounded-lg object-cover"
          />
        )}
        <div>
          <h1 className="font-semibold text-2xl text-[#363940]">{data.title}</h1>
          <h4 className="w-[290px] font-medium text-[#363940] text-base">{data.description}</h4>
        </div>
      </div>
      <div className="flex flex-col justify-between">
        <Label
          label={'Data da compra'}
          value={new Date(data.createdAt).toLocaleDateString('pt-BR', {
            timeZone: 'UTC',
          })}
        />
        <hr />
        <Label label={'Formato'} value={data.type?.split('/').pop()} />
        <hr />
        <Label label={'Tamanho'} value={formatFileSize(data.size ?? '')} />
        <hr />
        <Button className="h-[40px] min-w-[200px] rounded-[32px] px-4 py-2 font-manrope font-semibold text-[13px] leading-[120%]">
          <a href={data.url} target="_blank" rel="noreferrer" className="min-w-full text-center">
            Baixar arquivo
          </a>
        </Button>
      </div>
    </div>
  )
}

interface LabelProps {
  label: string | undefined
  value: string | undefined
}

export const Label = ({ label, value }: LabelProps) => {
  return (
    <div className="flex flex-row justify-between">
      <h5 className="text-[#717984] text-base">{label}</h5>
      <h5 className="font-semibold text-[#363940] text-base">{value}</h5>
    </div>
  )
}
