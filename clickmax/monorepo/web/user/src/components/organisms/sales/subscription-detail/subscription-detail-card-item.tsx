type SubscriptionDetailCardItemProps = {
  title: string
  content?: React.ReactNode
}

export const SubscriptionDetailCardItem = ({ title, content }: SubscriptionDetailCardItemProps) => {
  return (
    <div className="flex min-h-[44px] w-full rounded-lg bg-[#fcfcfdb3] px-6 shadow-table-header">
      <p className="flex w-full max-w-[250px] items-center font-inter font-normal text-slate-10 text-xs">
        {title}
      </p>
      <div className="flex w-full items-center font-plus-jakarta-sans font-semibold text-[#1C2024] text-sm">
        {content}
      </div>
    </div>
  )
}
