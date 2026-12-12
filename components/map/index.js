import { useState, useCallback, useRef } from 'react';
import { useThemeUI, Box } from 'theme-ui';
import { useThemedColormap } from '@carbonplan/colormaps';
import { Map as MapContainer, Raster, Fill, Line, RegionPicker } from '@carbonplan/maps';
import { Dimmer } from '@carbonplan/components';

import Loading from '../view/loading';
import useCustomColormap from '../store/use-custom-colormap';
// import Point from './point'
import JustAccessLayer from './just-access-layer';
import JustAccessPDF from './just-access-pdf';
import ZoomReset from './zoom-reset';
import Ruler from './ruler';
import Router from './router';
import LayerOrder from './layer-order';
import Search from './search/index';
import Spinner from './search/spinner';
import SearchLayer from './search/search-layer';

import { useStore } from '../store/index';

const Map = ({ mobile }) => {
  const { theme } = useThemeUI();
  const container = useRef(null);
  const [map, setMap] = useState(null);
  const zoom = useStore((state) => state.zoom);
  const center = useStore((state) => state.center);
  const glyphs = useStore((state) => state.glyphs);

  const risk = useStore((state) => state.risk);
  const crop = useStore((state) => state.crop);
  const band = useStore((state) => state.band);
  const clim = useStore((state) => state.clim)();
  const colormapName = useStore((state) => state.colormapName)();
  const colormap =
    risk == 'lethal_heat'
      ? useThemedColormap(colormapName, { count: 8 }).slice(0).reverse()
      : risk.startsWith('cdd') || risk.startsWith('hdd')
        ? useThemedColormap(colormapName).slice(0).reverse().slice(10, -10)
        : risk.startsWith('tavg')
          ? useCustomColormap(colormapName)
          : // (risk.startsWith('precip')) ? useCustomColormap(colormapName) :
            risk.startsWith('tc')
            ? useThemedColormap(colormapName).slice(0).reverse()
            : risk == 'slr'
              ? useThemedColormap(colormapName).slice(0).reverse()
              : risk.startsWith('cf')
                ? useCustomColormap(colormapName)
                : useThemedColormap(colormapName);

  const opacity = useStore((state) => state.opacity);
  const display = useStore((state) => state.display);
  const setRegionData = useStore((state) => state.setRegionData);
  const setRegionDataLoading = useStore((state) => state.setRegionDataLoading);
  const showRegionPicker = useStore((state) => state.showRegionPicker);

  const showJustAccess = useStore((state) => state.showJustAccess);
  const showReport = useStore((state) => state.showReport);
  const showLakes = useStore((state) => state.showLakes);
  const showCountriesOutline = useStore((state) => state.showCountriesOutline);
  const showRegionsOutline = useStore((state) => state.showRegionsOutline);
  const showStatesOutline = useStore((state) => state.showStatesOutline);
  const showStatesZoom = useStore((state) => state.showStatesZoom);

  const lookup = useStore((state) => state.lookup);
  const place = useStore((state) => state.place);
  const showSearch = useStore((state) => state.showSearch);
  const setShowSearch = useStore((state) => state.setShowSearch);
  const showSpinner = useStore((state) => state.showSpinner);
  const showSearchLayer = useStore((state) => state.showSearchLayer);

  // this callback was modified from its source: https://github.com/carbonplan/oae-web/blob/3eff3fb99a24a024f6f9a8278add9233a31e853b/components/map.js#L93
  const handleRegionData = useCallback(
    (data) => {
      // console.log(data)
      if (data.value == null) {
        setRegionDataLoading(true);
      } else if (data.value) {
        setRegionData(data.value);
        setRegionDataLoading(false);
      }
    },
    [setRegionData, setRegionDataLoading]
  );

  return (
    <Box
      ref={container}
      sx={{
        display: 'flex',
        flexBasis: '100%',
        justifyContent: 'center',
        'canvas.mapboxgl-canvas:focus': { outline: 'none' },
      }}
    >
      <MapContainer zoom={zoom} maxZoom={8.9} center={center} glyphs={glyphs}>
        {risk != 'slr' && !risk.startsWith('tc') && (
          <>
            <Fill
              id={'ocean-fill'}
              color={theme.rawColors.background}
              source={'https://storage.googleapis.com/risk-maps/vector/ocean'}
              variable={'ocean'}
              zIndex={-1}
            />

            {/* 
            <Point
              id={'cities'}
              color={theme.rawColors.primary}
              source={'https://storage.googleapis.com/risk-maps/vector/cities'}
              variable={'cities'}
              label={true}
              labelText={'name'}
              minZoom={6}
            /> 
            */}
          </>
        )}

        {risk == 'slr' && (
          <>
            <Fill
              id={'land-fill'}
              color={theme.rawColors.background}
              source={'https://storage.googleapis.com/risk-maps/vector/land'}
              variable={'land'}
              zIndex={-1}
            />
          </>
        )}

        <Line
          id={'ocean'}
          color={theme.rawColors.primary}
          source={'https://storage.googleapis.com/risk-maps/vector/ocean'}
          variable={'ocean'}
          width={1}
        />

        <Fill
          id={'lakes-fill'}
          color={theme.rawColors.background}
          source={'https://storage.googleapis.com/risk-maps/vector/largest_lakes'}
          variable={'largest_lakes'}
        />

        <Line
          id={'lakes'}
          color={theme.rawColors.primary}
          source={'https://storage.googleapis.com/risk-maps/vector/largest_lakes'}
          variable={'largest_lakes'}
          width={1}
        />

        {showRegionsOutline && (
          <Line
            id={'regions'}
            color={theme.rawColors.primary}
            source={'https://storage.googleapis.com/risk-maps/vector/regions'}
            variable={'regions'}
            width={1}
          />
        )}

        {showCountriesOutline && (
          <Line
            id={'countries'}
            color={theme.rawColors.primary}
            source={'https://storage.googleapis.com/risk-maps/vector/countries'}
            variable={'countries'}
            width={showStatesOutline && zoom > showStatesZoom ? 1.75 : 1}
          />
        )}

        {showStatesOutline && zoom > showStatesZoom && (
          <Line
            id={'states'}
            // color={theme.rawColors.primary}
            color={'grey'}
            source={'https://storage.googleapis.com/risk-maps/vector/states'}
            variable={'states'}
            width={zoom < 4 ? 0.5 : 1}
          />
        )}

        {showLakes && (
          <>
            <Fill
              id={'all-lakes-fill'}
              color={theme.rawColors.background}
              source={'https://storage.googleapis.com/risk-maps/vector/lakes'}
              variable={'lakes'}
              width={1}
            />

            <Line
              id={'all-lakes'}
              color={theme.rawColors.primary}
              source={'https://storage.googleapis.com/risk-maps/vector/lakes'}
              variable={'lakes'}
              width={1}
            />
          </>
        )}

        {risk.startsWith('tc') && (
          <Line
            id={'tc-boundaries'}
            color={theme.rawColors.secondary}
            source={'https://storage.googleapis.com/risk-maps/vector/tc_boundaries'}
            variable={'tc_boundaries'}
            width={1}
          />
        )}

        {showRegionPicker && (
          <RegionPicker
            color={theme.colors.primary}
            backgroundColor={theme.colors.background}
            fontFamily={theme.fonts.mono}
            fontSize={'14px'}
            minRadius={1}
            maxRadius={1500}
          />
        )}

        {/* 
          they key={} in the Line and Fill components forces the components to re-render. 
          so the risk prop controls whether any crop layer is shown and the change in the 
          crop prop's state controls the actual re-render between crop layers.
        */}
        {/* {(risk.startsWith('cf') && crop != "") && (
          <>
            <Fill
              key={`${crop}_mask`}
              source={crop == 'soy' ? `https://storage.googleapis.com/risk-maps/vector/${crop}bean_mask` : `https://storage.googleapis.com/risk-maps/vector/${crop}_mask`}
              variable={crop == 'soy' ? `${crop}bean_mask` : `${crop}_mask`}
              color={theme.rawColors.secondary}
              opacity={0.5}
            />

            <Line
              key={`${crop}`}
              source={crop == 'soy' ? `https://storage.googleapis.com/risk-maps/vector/${crop}bean` : `https://storage.googleapis.com/risk-maps/vector/${crop}`}
              variable={crop == 'soy' ? `${crop}bean` : `${crop}`}
              color={'black'}
              width={1}
            />
          </>
        )} */}

        <Raster
          key={risk}
          display={display}
          opacity={opacity}
          source={`https://storage.googleapis.com/risk-maps/zarr/${risk}.zarr`}
          variable={risk}
          clim={clim}
          colormap={colormap}
          selector={risk.startsWith('cf') ? { crop, band } : { band }}
          mode={risk == 'lethal_heat' ? 'grid' : 'texture'} // 'texture', 'grid', 'dotgrid'
          regionOptions={{ setData: handleRegionData, selector: {} }}
        />

        {showSpinner && <Spinner />}

        {place != null && lookup != null && showSearch && showSearchLayer && (
          <SearchLayer
            key={`search-layer-${place})}`}
            id={`search-layer-${Date.now()}`}
            // source={'https://storage.googleapis.com/risk-maps/vector/' + lookup }
            source={
              lookup == 'cities'
                ? `https://storage.googleapis.com/risk-maps/vector/${lookup}.geojson`
                : 'https://storage.googleapis.com/risk-maps/vector/' + lookup
            }
            opacity={0.0}
            // color={theme.rawColors.primary}
            color={'#860F4F'}
            type={lookup == 'cities' ? 'circle' : 'line'}
          />
        )}

        {!mobile && showJustAccess && <JustAccessLayer theme={theme} />}

        <Ruler mobile={mobile} />

        <ZoomReset mobile={mobile} />

        {!mobile && <Search showSearch={showSearch} setShowSearch={setShowSearch} />}

        {showReport && <JustAccessPDF />}

        <LayerOrder />

        <Router />

        {!mobile && (
          <Dimmer
            sx={{
              display: ['initial', 'initial', 'initial', 'initial'],
              position: 'absolute',
              color: 'primary',
              right: [70],
              bottom: [20, 20, 20, 20],
            }}
          />
        )}

        <Loading />
      </MapContainer>
    </Box>
  );
};

export default Map;
