import { Box } from 'theme-ui';
import DownloadBarData from './download-bar-data';
import DownloadTimeseriesData from './download-timeseries-data';

import { useStore } from '../../store/index';

export default function DownloadChartData() {
  const chartType = useStore((state) => state.chartType());

  const sx = {
    'data-download': {
      mt: [3],
      border: '1px solid orange',
    },
  };

  return (
    <Box sx={sx['data-download']}>
      {chartType}
      {/* {chartType == 'bar' && (
            <>
                Download data: <DownloadBarData data={binnedData} fileType={'CSV'} /> /{' '}
                <DownloadBarData data={binnedData} fileType={'JSON'} />
            </>
            )}
            {chartType == 'timeseries' && (
            <>
                Download data: <DownloadTimeseriesData data={plotData} fileType={'CSV'} /> /{' '}
                <DownloadTimeseriesData data={plotData} fileType={'JSON'} />
            </>
            )} */}
    </Box>
  );
}
