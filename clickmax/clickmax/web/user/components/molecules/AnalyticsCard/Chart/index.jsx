'use client'
import { Pie, PieChart } from 'recharts'

import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui'

export function Chart ({ chartData, chartConfig }) {
  return (
    <ChartContainer
      config={chartConfig}
      className="aspect-square max-h-[171px] max-w-[171px] mx-auto w-full"
    >
      <PieChart style={{ minWidth: '181px', minHeight: '181px' }}>
        <ChartTooltip
          cursor={false}
          wrapperStyle={{
            width: '100%'
          }}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie data={chartData} dataKey="leads" nameKey="name" innerRadius={30} />
      </PieChart>
    </ChartContainer>
  )
}
