import { Box } from 'theme-ui';
import { Filter } from '@carbonplan/components';

import { useStore } from '../store/index';

export default function ChartOptions() {
  const chartTypeOptions = useStore((state) => state.chartTypeOptions);
  const setChartTypeOptions = useStore((state) => state.setChartTypeOptions);

  return (
    <Box
      sx={{
        mt: [-2],
        mb: [3],
      }}
    >
      <Filter values={chartTypeOptions} setValues={setChartTypeOptions} multiSelect={false} />
    </Box>
  );
}
