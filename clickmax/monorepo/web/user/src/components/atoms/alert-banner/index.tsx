type AlertBannerProps = {
  icon?: React.ReactNode
  title: string
  description: string
  button?: React.ReactNode
}

export const AlertBanner = ({ icon, title, description, button }: AlertBannerProps) => {
  return (
    <div className="my-4 flex w-full gap-4 rounded-2xl border border-[#FF0052] bg-[#FFFFFF7A] p-4">
      {icon}
      <div className="flex flex-col gap-2">
        <p className="font-semibold text-[#EE0051] text-sm">{title}</p>
        <p className="font-semibold text-[#697077] text-sm">{description}</p>
        {button}
      </div>
    </div>
  )
}
