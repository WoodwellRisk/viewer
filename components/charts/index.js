import { useStore } from "../store/index";
import BarChart from "./bar-chart";
import ChartContainer from "./chart-container";
import ChartOptions from "./chart-options";
// import { DownloadChartData } from "./download/index";
import Timeseries from "./timeseries";

const Charts = () => {
	const chartType = useStore((state) => state.chartType());

	return (
		<>
			<ChartOptions />

			<ChartContainer>
				{chartType === "bar" && <BarChart />}
				{chartType === "timeseries" && <Timeseries />}
			</ChartContainer>

			{/* <DownloadChartData /> */}
		</>
	);
};

export default Charts;
