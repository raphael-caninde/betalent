import { useTranslation } from 'react-i18next'
import { Chart } from '../chart'

interface ChartDataItem {
  fill: string
  name: string
  leads: number
}

interface UTMChartProps {
  chartData: ChartDataItem[]
  chartConfig: any
  onSeeAll: () => void
}

export function UTMChart({ chartData, chartConfig, onSeeAll }: UTMChartProps) {
  const { t: translations } = useTranslation()
  const t = translations('Leads.Analytics', {
    returnObjects: true,
  })
  return (
    <div className="flex items-center gap-2">
      <div className="-mt-8 min-w-[181px]">
        <Chart chartData={chartData} chartConfig={chartConfig} />
      </div>
      <div className="-mt-6 flex w-full flex-col gap-2">
        {chartData.map((item) => (
          <div key={item.fill} className="flex items-center gap-2">
            <div
              className="min-h-[8px] min-w-[8px] rounded-full"
              style={{ backgroundColor: item.fill }}
            />
            <p className="whitespace-nowrap text-[14px] text-black-base">{item.name}</p>
            <div className="h-[1px] w-full bg-[#D7DDE6]" />
            <p className="text-black-base text-xs">{item.leads}%</p>
          </div>
        ))}
        <button type="button" className="flex justify-end" onClick={() => onSeeAll()}>
          <p className="font-semibold text-[#20009E] text-[13px]">{t.seeAll}</p>
        </button>
      </div>
    </div>
  )
}
