import { useMapbox } from "@carbonplan/maps";
import mapboxgl from "mapbox-gl";
import { useEffect, useRef } from "react";
import { useThemeUI } from "theme-ui";

import { useStore } from "../store/index";

const updatePaintProperty = (map, id, key, value) => {
	if (map.getLayer(id)) {
		map.setPaintProperty(id, key, value);
	}
};

// https://docs.mapbox.com/mapbox-gl-js/example/hover-styles/
// https://docs.mapbox.com/mapbox-gl-js/example/popup-on-hover/
// https://docs.mapbox.com/help/tutorials/create-interactive-hover-effects-with-mapbox-gl-js/
// https://www.woodwellclimate.org/project/just-access/completed-assessments/
const JustAccess = () => {
	const { map } = useMapbox();
	const { theme } = useThemeUI();

	const zoom = useStore((state) => state.zoom);
	const setReportURL = useStore((state) => state.setReportURL);
	const setShowReport = useStore((state) => state.setShowReport);
	const removed = useRef(false);
	const hoverPolygonId = useRef(null);
	const hoverPointId = useRef(null);
	const popupRef = useRef(null);

	const themeRef = useRef(theme);
	useEffect(() => {
		themeRef.current = theme;
	}, [theme]);

	useEffect(() => {
		if (!map) return;
		const handleMapRemove = () => {
			removed.current = true;
		};
		map.on("remove", handleMapRemove);
		return () => map.off("remove", handleMapRemove);
	}, [map]);

	useEffect(() => {
		if (!map) return;

		if (zoom < 4) {
			updatePaintProperty(map, "just-access-points", "circle-radius", 3);
		} else if (zoom < 6) {
			updatePaintProperty(map, "just-access-points", "circle-radius", 5);
		} else {
			updatePaintProperty(map, "just-access-points", "circle-radius", 7);
		}
	}, [map, zoom]);

	useEffect(() => {
		if (!map) return;

		updatePaintProperty(map, "just-access-fill", "fill-color", theme.rawColors.primary);
		updatePaintProperty(map, "just-access-line", "line-color", theme.rawColors.primary);
		updatePaintProperty(map, "just-access-points", "circle-stroke-color", theme.rawColors.primary);
	}, [map, theme]);

	useEffect(() => {
		if (!map) return;

		const theme = themeRef.current;

		const onReportClick = (event) => {
			// https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
			// https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes
			// https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/data-*
			// alternatively: let url = button.getAttribute("data-url")
			const url = event.target.dataset.url;
			setReportURL(url);
			setShowReport(true);
		};

		const handlePopupClick = (event) => {
			if (event.target.classList?.contains("report-link")) {
				onReportClick(event);
			}
		};
		document.addEventListener("click", handlePopupClick);
		const handlers = [];
		let cancelled = false;

		popupRef.current = new mapboxgl.Popup({
			closeButton: true,
			closeOnClick: false,
		});

		const addJustAccessLayers = async () => {
			fetch("https://storage.googleapis.com/risk-maps/vector/ja_polygons.geojson")
				.then((response) => response.json())
				.then((polygonData) => {
					if (cancelled) return;

					try {
						if (!map.getSource("just-access-polygons-source")) {
							map.addSource("just-access-polygons-source", {
								type: "geojson",
								data: polygonData,
								generateId: true,
							});
						}

						if (!map.getLayer("just-access-fill")) {
							map.addLayer({
								id: "just-access-fill",
								type: "fill",
								source: "just-access-polygons-source",
								paint: {
									"fill-color": theme.rawColors.primary,
									// 'fill-opacity': 0.3,
									"fill-opacity": [
										"case",
										["boolean", ["feature-state", "hover"], false],
										0.5,
										0.3,
									],
								},
								slot: "bottom",
							});
						}

						if (!map.getLayer("just-access-line")) {
							map.addLayer({
								id: "just-access-line",
								type: "line",
								source: "just-access-polygons-source",
								paint: {
									"line-color": theme.rawColors.primary,
									"line-width": 1.5,
								},
								slot: "bottom",
							});
						}

						// https://docs.mapbox.com/mapbox-gl-js/example/hover-styles/
						const handleFillEnter = (e) => {
							map.getCanvas().style.cursor = "pointer";

							if (e.features.length > 0) {
								if (hoverPolygonId.current !== null) {
									map.setFeatureState(
										{ source: "just-access-polygons-source", id: hoverPolygonId.current },
										{ hover: false },
									);
								}

								const polygonFeatures = map
									.queryRenderedFeatures(e.point)
									.filter((feature) => feature.geometry.type !== "Point");
								hoverPolygonId.current = polygonFeatures[0].id;
								map.setFeatureState(
									{ source: "just-access-polygons-source", id: hoverPolygonId.current },
									{ hover: true },
								);
							}
						};

						const handleFillLeave = () => {
							map.getCanvas().style.cursor = "";

							if (hoverPolygonId.current !== null) {
								map.setFeatureState(
									{ source: "just-access-polygons-source", id: hoverPolygonId.current },
									{ hover: false },
								);
							}
							hoverPolygonId.current = null;
						};

						const handleFillClick = (e) => {
							// https://docs.mapbox.com/mapbox-gl-js/example/polygon-popup-on-click/
							const features = map.queryRenderedFeatures(e.point);
							const pointFeatures = features.filter((feature) => feature.geometry.type === "Point");
							const polygonFeatures = features.filter(
								(feature) => feature.geometry.type !== "Point",
							);
							// there is at least one instance of when a point feature overlays a
							// polygon feature; in that case we want the polygon's properties
							// unless we click the point
							if (pointFeatures.length === 0 && polygonFeatures.length > 0) {
								const name = polygonFeatures[0].properties.name;
								const url = polygonFeatures[0].properties.url;

								let htmlString = `<p style='user-select: none;'>${name}</p>`;
								if (url !== "none") {
									if (name === "Chiapas, Mexico") {
										htmlString += `<button class='report-link' style='user-select: none;' data-url='${url}'>Read the full assessment (Spanish)</button>`;
									} else {
										htmlString += `<button class='report-link' style='user-select: none;' data-url='${url}'>Read the full assessment</button>`;
									}
								}

								popupRef.current
									.setLngLat(e.lngLat)
									.setHTML(htmlString)
									.setMaxWidth(500)
									.addTo(map);
							}
						};

						map.on("mouseenter", "just-access-fill", handleFillEnter);
						map.on("mouseleave", "just-access-fill", handleFillLeave);
						map.on("click", "just-access-fill", handleFillClick);
						handlers.push(
							["mouseenter", "just-access-fill", handleFillEnter],
							["mouseleave", "just-access-fill", handleFillLeave],
							["click", "just-access-fill", handleFillClick],
						);
					} catch (error) {
						console.error(error);
					}
				});

			fetch("https://storage.googleapis.com/risk-maps/vector/ja_points.geojson")
				.then((response) => response.json())
				.then((pointsData) => {
					if (cancelled) return;

					try {
						if (!map.getSource("just-access-points-source")) {
							map.addSource("just-access-points-source", {
								type: "geojson",
								data: pointsData,
								generateId: true,
							});
						}

						if (!map.getLayer("just-access-points")) {
							const currentZoom = useStore.getState().zoom;

							map.addLayer({
								id: "just-access-points",
								type: "circle",
								source: "just-access-points-source",
								paint: {
									"circle-color": theme.rawColors.primary,
									"circle-stroke-color": theme.rawColors.primary,
									// 'circle-opacity': 0.3,
									"circle-opacity": [
										"case",
										["boolean", ["feature-state", "hover"], false],
										0.5,
										0.3,
									],
									"circle-radius":
										currentZoom < 3 ? 2 : currentZoom < 4 ? 3 : currentZoom < 6 ? 5 : 7,
									"circle-stroke-width": 1.5,
								},
								slot: "top",
							});
						}

						const handlePointsEnter = (e) => {
							map.getCanvas().style.cursor = "pointer";

							if (e.features.length > 0) {
								if (hoverPointId.current !== null) {
									map.setFeatureState(
										{ source: "just-access-points-source", id: hoverPointId.current },
										{ hover: false },
									);
								}

								const pointFeatures = map
									.queryRenderedFeatures(e.point)
									.filter((feature) => feature.geometry.type === "Point");
								hoverPointId.current = pointFeatures[0].id;
								map.setFeatureState(
									{ source: "just-access-points-source", id: hoverPointId.current },
									{ hover: true },
								);
							}
						};

						const handlePointsLeave = () => {
							map.getCanvas().style.cursor = "";

							// FIX: both spots were using the ref OBJECT — the null
							// check was always true and the id was garbage
							if (hoverPointId.current !== null) {
								map.setFeatureState(
									{ source: "just-access-points-source", id: hoverPointId.current },
									{ hover: false },
								);
							}
							hoverPointId.current = null;
						};

						const handlePointsClick = (e) => {
							const pointFeatures = map
								.queryRenderedFeatures(e.point)
								.filter((feature) => feature.geometry.type === "Point");
							const name = pointFeatures[0].properties.name;
							const url = pointFeatures[0].properties.url;

							let htmlString = `<p style='user-select: none;'>${name}</p>`;
							if (url !== "none") {
								htmlString += `<button class='report-link' style='user-select: none;' data-url='${url}'>Read the full assessment</button>`;
							}

							popupRef.current.setLngLat(e.lngLat).setHTML(htmlString).setMaxWidth(500).addTo(map);
						};

						map.on("mouseenter", "just-access-points", handlePointsEnter);
						map.on("mouseleave", "just-access-points", handlePointsLeave);
						map.on("click", "just-access-points", handlePointsClick);
						handlers.push(
							["mouseenter", "just-access-points", handlePointsEnter],
							["mouseleave", "just-access-points", handlePointsLeave],
							["click", "just-access-points", handlePointsClick],
						);
					} catch (error) {
						console.error(error);
					}
				});
		};
		addJustAccessLayers();

		return () => {
			cancelled = true;
			document.removeEventListener("click", handlePopupClick);

			for (const [type, layer, handler] of handlers) {
				map.off(type, layer, handler);
			}

			popupRef.current?.remove();

			if (!removed.current) {
				for (const id of ["just-access-fill", "just-access-line", "just-access-points"]) {
					if (map.getLayer(id)) map.removeLayer(id);
				}
			}
		};
	}, [map, setShowReport, setReportURL]);

	return null;
};

export default JustAccess;
