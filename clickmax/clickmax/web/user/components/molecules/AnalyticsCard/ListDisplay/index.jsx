export function ListDisplay ({ listData }) {
  return (
    <div className="flex flex-col gap-2">
    {listData?.map((item, index) => (
      <div className="flex items-center gap-2" key={index}>
        <p className="text-[12px] text-[#7A8696]">{item.title}:</p>
        <p className="text-[12px] text-black-base">{item.rate}</p>
      </div>
    ))}
    </div>
  )
}
