import { useMemo } from 'react';
import { Box } from 'theme-ui';
import { useShallow } from 'zustand/shallow';
import { AxisLabel, Chart, Circle, Grid, Line, Plot, Ticks, TickLabels } from '@carbonplan/charts';

import { useStore } from '../store/index';

export default function Timeseries() {
  const risk = useStore((state) => state.risk);
  const band = useStore((state) => state.band);
  const crop = useStore((state) => state.crop);
  const riskOptions = useStore((state) => state.riskOptions);
  const bandLabel = useStore(useShallow((state) => state.bandLabel()));
  const riskLabels = useStore(useShallow((state) => state.riskLabels()));
  const chartLabel = useStore(useShallow((state) => state.chartLabel()));
  const clim = useStore(useShallow((state) => state.clim()));
  const sliding = useStore((state) => state.sliding);
  const regionData = useStore((state) => state.regionData);

  const sx = {
    chart: {
      width: '100%',
      height: '100%',
    },
    chartWarning: {
      height: '100%',
      display: 'flex',
      textAlign: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      color: 'red',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: 'red',
      borderRadius: '4px',
    },
  };

  const bands = riskOptions[risk]['bands'];
  const hasData = Boolean(
    regionData && regionData[risk] && bands && (!risk.startsWith('cf') || regionData[risk][crop])
  );

  const data = hasData ? (risk.startsWith('cf') ? regionData[risk][crop] : regionData[risk]) : null;

  let chartData = useMemo(() => {
    if (!data) return {};

    let lineData = {};
    bands.forEach((b) => {
      let filteredData = data[b]?.filter((d) => d !== 9.969209968386869e36);
      const average = filteredData.reduce((a, b) => a + b, 0) / filteredData.length;
      lineData[b] = average;
    });
    return lineData;
  }, [data, bands]);

  if (!hasData) {
    return null;
  }

  const plotData = bands.map((b) => [b, chartData[b]]);

  return (
    <>
      <Box sx={{ ...sx.chart }} className="chart-container">
        {(risk == 'lethal_heat' || risk == 'slr' || risk == 'permafrost') && (
          <Box sx={sx.chartWarning}>
            <Box>
              This type of chart is not available for the {riskLabels[risk].toLowerCase()} data.
            </Box>
          </Box>
        )}

        {risk != 'lethal_heat' && risk != 'slr' && risk != 'permafrost' && (
          <>
            <Chart x={[bands[0], bands.slice(-1)]} y={clim} padding={{ left: 60, top: 20 }}>
              <Ticks left bottom />
              {risk == 'cdd' ? (
                <TickLabels left labels={['0', '2k', '4k', '6k', '8k', '10k']} />
              ) : risk == 'hdd' ? (
                <TickLabels left labels={['0', '2k', '4k', '6k', '8k', '10k', '12k', '14k']} />
              ) : (
                <TickLabels left />
              )}
              <TickLabels bottom values={bands} />
              <AxisLabel left>{chartLabel}</AxisLabel>
              <AxisLabel bottom>{bandLabel}</AxisLabel>
              <Grid vertical horizontal />

              <Plot>
                <Line
                  data={[
                    [band, clim[0]],
                    [band, clim[1]],
                  ]}
                  color="secondary"
                  sx={{
                    opacity: sliding ? 1 : 0,
                    strokeDasharray: 4,
                    transition: 'opacity 0.15s',
                  }}
                />

                <Line data={plotData} width={1.5} color={'black'} />

                {/* https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every */}
                {!plotData.every((value) => isNaN(value[1])) && (
                  <Circle x={band} y={chartData[band]} size={8} />
                )}
              </Plot>
            </Chart>
          </>
        )}
      </Box>
    </>
  );
}
