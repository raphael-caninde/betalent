type SubscriptionDetailCardProps = {
  title?: string
  children?: React.ReactNode
}

export const SubscriptionDetailCard = ({ title, children }: SubscriptionDetailCardProps) => {
  return (
    <div className="relative flex w-full flex-col gap-2 rounded-2xl bg-gradient-to-b from-[#EFF1F2] to-transparent p-4">
      <div className="absolute inset-x-0 bottom-0 z-[-1] h-[100%] rounded-2xl">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#EFF1F2] to-[#EFF1F2]" />
        <div className="absolute inset-0 rounded-2xl after:absolute after:inset-0 after:scale-x-[1.5] after:bg-[radial-gradient(circle_at_bottom,_rgba(212,255,0,0.1)_0%,_transparent_70%)]" />
      </div>

      <div className="] pt-3 pr-[5px] pb-5 pl-2.5">
        <h3 className="font-plus-jakarta-sans font-semibold text-xl">{title}</h3>
      </div>

      <div className="z-10">{children}</div>
    </div>
  )
}
