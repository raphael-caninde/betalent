import React from 'react'
import ReactApexChart from 'react-apexcharts'

class LineChart extends React.Component<ChartProps, ChartState> {
	constructor(props: {
		chartData: ChartProps['chartData']
		chartOptions: ChartProps['chartOptions']
	}) {
		super(props)

		this.state = {
			chartData: [],
			chartOptions: {},
		}
	}

	componentDidMount() {
		this.setState({
			chartData: this.props.chartData,
			chartOptions: this.props.chartOptions,
		})
	}

	render() {
		return (
			<ReactApexChart
				options={this.state.chartOptions}
				series={this.state.chartData}
				type='line'
				width='100%'
				height='100%'
			/>
		)
	}
}

export default LineChart
