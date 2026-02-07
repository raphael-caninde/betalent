'use client'

export const DescriptionContainer = ({ title, description }) => {
  return (
      <div className="flex flex-col gap-6 w-full">
        <h2 className="text-[#363940] text-[22px] font-semibold">{title}</h2>
        <div className="w-[288px]">
          <h2 className="text-[#61666D] text-sm font-medium">{description}</h2>
        </div>
      </div>
  )
}
