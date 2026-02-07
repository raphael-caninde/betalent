import React from 'react'
import Chart from 'react-apexcharts'

export default class BarChart extends React.Component<ChartProps, ChartState> {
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
			<Chart
				options={this.state.chartOptions}
				series={this.state.chartData}
				type='bar'
				width='100%'
				height='100%'
			/>
		)
	}
}
