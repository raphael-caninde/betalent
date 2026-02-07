interface ListItem {
  title: string
  rate: string
}

interface ListDisplayProps {
  listData: ListItem[]
}

export function ListDisplay({ listData }: ListDisplayProps) {
  return (
    <div className="flex flex-col gap-2">
      {listData?.map((item) => (
        <div className="flex items-center gap-2" key={item.title}>
          <p className="font-inter font-normal text-[#697077] text-[12px]">{item.title}:</p>
          <p className="font-normal text-[#1F2123] text-[12px]">{item.rate}</p>
        </div>
      ))}
    </div>
  )
}
