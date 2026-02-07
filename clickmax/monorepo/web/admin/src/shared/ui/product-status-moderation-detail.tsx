import type { GetProduct2xxAggregators } from '@clickmax/admin-sdk'

type ProductStatusModerationDetailProps = Omit<
  GetProduct2xxAggregators,
  'blocked' | 'incomplete' | 'pendingModeration'
> & {
  owner: string
  blocked?: number
  incomplete?: number
}

export const ProductStatusModerationDetail = ({
  approved,
  blocked,
  pending,
  refused,
  archived,
  incomplete,
  owner,
}: ProductStatusModerationDetailProps) => {
  return (
    <div className="flex w-52 flex-col gap-2">
      <h5 className="font-semibold text-[#363940] text-base">{owner}</h5>
      <hr />
      <div className="flex flex-row justify-between">
        <h5 className="text-[#717984] text-base">Enviados</h5>
        <h5 className="font-semibold text-[#363940] text-base">{pending}</h5>
      </div>
      <hr />
      <div className="flex flex-row justify-between">
        <h5 className="text-[#717984] text-base">Aprovados</h5>
        <h5 className="font-semibold text-[#4FA834] text-base">{approved}</h5>
      </div>
      <hr />
      <div className="flex flex-row justify-between">
        <h5 className="text-[#717984] text-base">Reprovados</h5>
        <h5 className="font-semibold text-[#A81914] text-base">{refused}</h5>
      </div>
      <hr />
      {incomplete !== null && incomplete !== undefined && (
        <div className="flex flex-row justify-between">
          <h5 className="text-[#717984] text-base">Incompletos</h5>
          <h5 className="font-semibold text-[#61666D] text-base">{incomplete}</h5>
        </div>
      )}
      {archived !== null && archived !== undefined && (
        <div className="flex flex-row justify-between">
          <h5 className="text-[#717984] text-base">Arquivados</h5>
          <h5 className="font-semibold text-[#61666D] text-base">{archived}</h5>
        </div>
      )}
      {blocked !== null && blocked !== undefined && (
        <div className="flex flex-row justify-between">
          <h5 className="text-[#717984] text-base">Bloqueados</h5>
          <h5 className="font-semibold text-[#61666D] text-base">{blocked}</h5>
        </div>
      )}
    </div>
  )
}
