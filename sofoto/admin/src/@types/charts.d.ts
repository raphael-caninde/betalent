export {}

declare global {
	type ChartProps = {
		chartData: ApexAxisChartSeries | ApexNonAxisChartSeries
		chartOptions: ApexCharts.ApexOptions
	}

	type ChartState = {
		chartData: ApexAxisChartSeries | ApexNonAxisChartSeries
		chartOptions: ApexCharts.ApexOptions
	}
}
