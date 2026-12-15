import { useMapbox } from "@carbonplan/maps";
import { useEffect } from "react";

import { useStore } from "../store/index";

const LayerOrder = () => {
	const { map } = useMapbox();
	const risk = useStore((state) => state.risk);
	const zoom = useStore((state) => state.zoom);
	const showStatesZoom = useStore((state) => state.showStatesZoom);
	const showSearchLayer = useStore((state) => state.showSearchLayer);
	const showStatesOutline = useStore((state) => state.showStatesOutline);
	const showCountriesOutline = useStore((state) => state.showCountriesOutline);

	useEffect(() => {
		if (!map) return;
		if (showCountriesOutline && showStatesOutline && zoom >= showStatesZoom) {
			const layers = map.getStyle().layers;
			const states = layers.filter((layer) => layer.source === "states")[0];
			const countries = layers.filter((layer) => layer.source === "countries")[0];

			if (countries.length !== 0) {
				map.moveLayer(states.id, countries.id);
			}
		}
	}, [map, showStatesOutline, showStatesZoom, showCountriesOutline, zoom]);

	useEffect(() => {
		if (!map) return;

		if (showSearchLayer && (showCountriesOutline || showStatesOutline)) {
			const layers = map.getStyle().layers;

			const states = layers.filter((layer) => layer.source === "states")[0];
			const countries = layers.filter((layer) => layer.source === "countries")[0];
			const searchLayer = layers.filter((layer) => layer.source.startsWith("search-layer"))[0];

			if (searchLayer && showCountriesOutline) {
				map.moveLayer(countries.id, searchLayer.id);
			}
			if (searchLayer && showStatesOutline && zoom >= showStatesZoom) {
				map.moveLayer(states.id, searchLayer.id);
			}
		}
	}, [map, showStatesOutline, showStatesZoom, showCountriesOutline, showSearchLayer, zoom]);

	useEffect(() => {
		if (!map) return;
		const layers = map.getStyle().layers;

		if (risk !== "slr" && !risk.startsWith("tc")) {
			const oceanFill = layers.filter((layer) => layer.source === "ocean-fill")[0];
			const ocean = layers.filter((layer) => layer.source === "ocean")[0];

			if (oceanFill.length !== 0) {
				map.moveLayer(oceanFill.id, ocean.id);
			}
		}
		if (risk === "slr") {
			const landFill = layers.filter((layer) => layer.source === "land-fill")[0];
			const ocean = layers.filter((layer) => layer.source === "ocean")[0];

			if (landFill.length !== 0) {
				map.moveLayer(landFill.id, ocean.id);
			}
		}
	}, [map, risk]);

	return null;
};

export default LayerOrder;
