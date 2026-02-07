import { Pie, PieChart } from 'recharts'

import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui'

interface ChartProps {
  chartData: any
  chartConfig: any
}

export function Chart({ chartData, chartConfig }: ChartProps) {
  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square max-h-[171px] w-full max-w-[171px]"
    >
      <PieChart style={{ minWidth: '181px', minHeight: '181px' }}>
        <ChartTooltip
          cursor={false}
          wrapperStyle={{
            width: '100%',
          }}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie data={chartData} dataKey="leads" nameKey="name" innerRadius={30} />
      </PieChart>
    </ChartContainer>
  )
}
