import { useEffect } from 'react';
import { Box, Spinner } from 'theme-ui';

import { fontToDataUri } from './utils';
import { useStore } from '../store/index';

export default function ChartContainer({ children }) {
  const setGintoUri = useStore((state) => state.setGintoUri);
  const setGemeliUri = useStore((state) => state.setGemeliUri);

  // const queryStatus = useStore((state) => state.queryStatus);

  // change the path later on
  useEffect(() => {
    fontToDataUri(
      'https://storage.googleapis.com/risk-maps/media/fonts/ginto-normal-regular.ttf'
    ).then((fontUri) => setGintoUri(fontUri));
    fontToDataUri(
      'https://storage.googleapis.com/risk-maps/media/fonts/gemeli-mono-regular.ttf'
    ).then((fontUri) => setGemeliUri(fontUri));
  }, []);

  return (
    <Box
      as="div"
      id={'chart-container'}
      sx={{
        width: '100%',
        height: [0, '250px', '285px', '285px'],
      }}
    >
      <Box
        as="div"
        sx={{
          flex: '1 1 auto',
          position: 'relative',
          height: '100%',
        }}
      >
        {children}

        {/* {queryStatus === 'loading' && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Spinner size={35} strokeWidth={3} />
          </Box>
        )} */}
      </Box>
    </Box>
  );
}
