import { useTranslations } from 'next-intl'
import { Chart as PieChart } from '../Chart'

export function UTMChart ({ chartData, chartConfig, onSeeAll }) {
  const t = useTranslations('Leads.Analytics')
  return (
    <div className="flex items-center gap-2">
    <div className="min-w-[181px] -mt-8">
      <PieChart chartData={chartData} chartConfig={chartConfig} />
    </div>
    <div className="flex flex-col gap-2 w-full -mt-6">
      {chartData.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="min-w-[8px] min-h-[8px] rounded-full"
            style={{ backgroundColor: item.fill }}
          />
          <p className="text-[14px] text-black-base whitespace-nowrap">
            {item.name}
          </p>
          <div className="bg-[#D7DDE6] w-full h-[1px]" />
          <p className="text-xs text-black-base">{item.leads}%</p>
        </div>
      ))}
      <button className="flex justify-end" onClick={() => onSeeAll()}>
        <p className="text-[13px] text-[#20009E] font-semibold">{t('seeAll')}</p>
      </button>
      </div>
    </div>
  )
}
