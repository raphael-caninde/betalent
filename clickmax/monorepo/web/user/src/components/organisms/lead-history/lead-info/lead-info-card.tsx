import { PenEdit } from '@/shared/ui/icons'

export type LeadInfoCardProps = {
  title: string
  onEdit: () => void
  children?: React.ReactNode
}

export const LeadInfoCard = ({ title, onEdit, children }: LeadInfoCardProps) => {
  return (
    <div className="rounded-[14px] bg-[#ffffffcc] shadow-card backdrop-blur-sm">
      <div className="flex h-[56px] items-center justify-between border-[#0000000a] border-b px-6 py-4">
        <p className="font-bold font-plus-jakarta-sans text-base text-neutral-900 leading-[120%]">
          {title}
        </p>

        <button
          type="button"
          onClick={() => {
            onEdit()
          }}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0000000a] text-[#313335]"
        >
          <PenEdit />
        </button>
      </div>
      <div className="border-[#0000000a] border-b p-6">{children}</div>
    </div>
  )
}
