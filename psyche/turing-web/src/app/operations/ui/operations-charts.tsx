import { AreaCardChart } from './charts/area-card-chart';
import { ChartCardContainer } from './charts/chart-card-container';
import { LineChartContainer } from './charts/line-chart-container';
import { MixBarChart } from './charts/mix-bar-chart';
import { PieChartContainer } from './charts/pie-chart-container';
import { ScatterPlotChart } from './charts/scatter-plot-chart';

export function OperationsCharts() {
  return (
    <section className="scrollbar col flex h-full max-h-[calc(100vh-15rem)] w-full flex-col gap-6 overflow-auto">
      <div className="row g-0 w-full gap-6">
        <ChartCardContainer className="col max-h-[359px]">
          <MixBarChart />
        </ChartCardContainer>

        <ChartCardContainer className="col max-h-[359px]">
          <PieChartContainer />
        </ChartCardContainer>

        <ChartCardContainer className="col max-h-[359px]">
          <AreaCardChart />
        </ChartCardContainer>
      </div>

      <div className="row g-0 items-start justify-center gap-6">
        <ChartCardContainer className="col">
          <ScatterPlotChart />
        </ChartCardContainer>

        <ChartCardContainer className="col">
          <LineChartContainer />
        </ChartCardContainer>
      </div>
    </section>
  );
}
