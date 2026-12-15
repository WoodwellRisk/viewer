import { AxisLabel, Chart, Grid, Plot, TickLabels, Ticks } from "@carbonplan/charts";
import * as d3 from "d3";
import { useMemo } from "react";
import { Box } from "theme-ui";
import { useShallow } from "zustand/shallow";
import { useStore } from "../store/index";
import Bar from "./bar";

// Next step: move towards processing all warming levels / time periods at the same time
// so that users can download all of the data for the bar chart.
// https://github.com/WoodwellRisk/drought-monitor/blob/react-v1/components/sidebar/charts/density-plot.js
const BarChart = () => {
	const clim = useStore(useShallow((state) => state.clim()));
	const risk = useStore((state) => state.risk);
	const band = useStore((state) => state.band);
	const chartLabel = useStore((state) => state.chartLabel());
	const crop = useStore((state) => state.crop);
	const regionData = useStore((state) => state.regionData);

	const sx = {
		chart: {
			width: "100%",
			height: "100%",
		},
	};

	const hasData = Boolean(regionData?.[risk]);
	const data = hasData ? (risk.startsWith("cf") ? regionData[risk][crop] : regionData[risk]) : null;

	const min = clim[0];
	const max = clim[1];

	// for some layers, there are values that are above the ranges in climRanges, where I created a "truncated" colormap.
	// so for anything above or below those ranges, there is "no data" to show in the histogram.
	// i solved this by setting values above and below the colormap values to the min / max of climRanges.
	// https://stackoverflow.com/questions/22311544/get-indices-indexes-of-all-occurrences-of-an-element-in-an-array
	const { binnedData, _binEdges, binWidth } = useMemo(() => {
		if (!data) return { binnedData: {}, binEdges: [], binWidth: 0 };

		// bin the data
		const nBins = risk === "tavg" ? 12 : 10;
		const range = max - min;
		const binWidth = risk === "hot_days" || risk === "warm_nights" ? 30 : range / nBins;

		// the sea level rise, temperature and lethal heat bins need to be shifted
		// "out of the box", the binning method works for variables with range [0, value]
		// the sea level rise and temperature data layers go from [-value, value]
		// the lethal heat data only goes from [1, 4]
		let binEdges = Array(nBins + 1)
			.fill(0)
			.map((_, i) => Number((i * binWidth).toFixed(2)));
		if (risk === "slr") {
			binEdges = binEdges.map((d) => Number((d - 0.5).toFixed(1)));
		} else if (risk === "lethal_heat") {
			binEdges = binEdges.map((d) => Number((d + 1.0).toFixed(1)));
		} else if (risk === "tavg") {
			binEdges = [];
			const end = max;
			for (let idx = min; idx < end + 5; idx += 5) {
				binEdges.push(idx);
			}
		}

		const bin = d3.bin().domain([min, max]).thresholds(binEdges);

		const bands = Object.keys(data).sort();
		const binnedData = {};

		bands.forEach((band) => {
			const graphData = [];
			data[band].forEach((element) => {
				if (element !== 9.969209968386869e36) {
					if (element > max) {
						graphData.push(max);
					} else if (element < min) {
						graphData.push(min);
					} else {
						graphData.push(element);
					}
				}
			});
			const dataCount = graphData.length;

			// bin the data
			const bins = bin(graphData);

			let percentages;
			const initialValue = 0;
			// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce
			const checkEmptyArrays = bins.reduce((total, arr) => total + arr.length, initialValue);
			if (checkEmptyArrays === 0) {
				// then there is no data to display
				percentages = Array(nBins + 1).fill(0);
			} else {
				percentages = bins.map((arr) => {
					return Number(((arr.length / dataCount) * 100).toFixed(0));
				});
			}

			// https://stackoverflow.com/questions/22015684/zip-arrays-in-javascript
			const zip = (x, y) => Array.from(Array(x.length), (_, i) => [x[i], y[i]]);
			const binnedBand = zip(
				binEdges.map((edge) => edge),
				percentages,
			);
			binnedData[band] = binnedBand;
		});

		// const sortedData = Object.keys(binnedData).sort().reduce((acc, key) => {
		//     acc[key] = binnedData[key];
		//     return acc;
		// }, {});

		// return sortedData;
		return { binnedData, binEdges, binWidth };
	}, [data, risk, min, max]);

	const plotData = binnedData[band];
	const xMin = risk === "tavg" ? min - 2.5 : min - binWidth;
	const xMax = risk === "tavg" ? max + 5 : max + binWidth;

	return (
		<Box sx={{ ...sx.chart }} className="chart-container">
			<Chart x={[xMin, xMax]} y={[0, 100]} padding={{ left: 50, top: 0 }}>
				<Grid vertical horizontal />
				<Ticks left bottom />
				<TickLabels left bottom />
				<AxisLabel left>Percent</AxisLabel>
				<AxisLabel bottom>{chartLabel}</AxisLabel>
				{plotData && (
					<Plot>
						<Bar data={plotData} strokeWidth={0.5} />
					</Plot>
				)}
			</Chart>
		</Box>
	);
};

export default BarChart;
