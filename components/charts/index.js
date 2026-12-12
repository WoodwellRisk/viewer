import ChartOptions from './chart-options';
import ChartContainer from './chart-container';
import BarChart from './bar-chart';
import Timeseries from './timeseries';
import { DownloadChartData } from './download/index';

import { useStore } from '../store/index';

const Charts = () => {
  const chartType = useStore((state) => state.chartType());

  return (
    <>
      <ChartOptions />

      <ChartContainer>
        {chartType === 'bar' && <BarChart />}
        {chartType === 'timeseries' && <Timeseries />}
      </ChartContainer>

      {/* <DownloadChartData /> */}
    </>
  );
};

export default Charts;
