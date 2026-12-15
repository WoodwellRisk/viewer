import { useMapbox } from "@carbonplan/maps";
import { usePathname } from "next/navigation";
import { useRouter } from "next/router";
import { useEffect, useRef } from "react";

import { useStore } from "../store/index";

const verifySearchParams = (url) => {
	// check to see if there are other search params that shouldn't be there
	url.searchParams.forEach((_, key) => {
		if (!["category", "layer", "zoom", "center"].includes(key)) {
			url.searchParams.delete(key);
		}
	});
};

const getInitialCategoryAndLayer = (url, categories, associatedRisks) => {
	let initialCategory, initialLayer;
	const tempCategory = url.searchParams.get("category");
	const tempLayer = url.searchParams.get("layer");

	if (
		tempCategory != null &&
		typeof tempCategory === "string" &&
		categories.includes(tempCategory.replace("-", " "))
	) {
		initialCategory = tempCategory.replace("-", " ");

		// if the category is valid, we still need to validate that the layer is associated with that category
		if (
			tempLayer != null &&
			typeof tempLayer === "string" &&
			associatedRisks[initialCategory].includes(tempLayer)
		) {
			initialLayer = tempLayer;
		} else {
			// if the category exists, but the pairing [category, layer] does not, then default to the first layer in that category
			initialLayer = associatedRisks[initialCategory][0];
		}
	} else {
		// if the category is not valid, then default to first category and layer for landing page
		initialCategory = "water stress";
		initialLayer = "drought";
	}

	url.searchParams.set("category", initialCategory.replace(" ", "-"));
	url.searchParams.set("layer", initialLayer);

	return [initialCategory, initialLayer];
};

const getInitialZoom = (url) => {
	let initialZoom;
	const tempZoom = url.searchParams.get("zoom");

	if (tempZoom != null && typeof parseFloat(tempZoom) === "number" && parseFloat(tempZoom) > 0.0) {
		initialZoom = tempZoom;
	} else {
		initialZoom = 1;
	}

	url.searchParams.set("zoom", initialZoom);
	return initialZoom;
};

const getInitialCenter = (url) => {
	let initialCenter;

	// this makes sure that the center search param is in array format, so we don't need to check the type
	let tempCenter = url.searchParams.get("center");
	if (tempCenter == null) {
		url.searchParams.set("center", "-40,40");
		return [-40, 40];
	}

	tempCenter = tempCenter.split(",").map((d) => parseFloat(d));

	if (
		tempCenter.length === 2 &&
		typeof tempCenter[0] === "number" &&
		!Number.isNaN(tempCenter[0]) &&
		typeof tempCenter[1] === "number" &&
		!Number.isNaN(tempCenter[1])
	) {
		if (tempCenter[1] >= -90 && tempCenter[1] <= 90) {
			initialCenter = tempCenter.toString();
		} else {
			initialCenter = "-40,40";
		}
	} else {
		initialCenter = "-40,40";
	}

	url.searchParams.set("center", initialCenter);
	return initialCenter.split(",").map((d) => parseFloat(d));
};

const Router = () => {
	const { map } = useMapbox();
	const router = useRouter();
	const pathname = usePathname();
	const initialized = useRef(false);

	const category = useStore((state) => state.category);
	const risk = useStore((state) => state.risk);
	const zoom = useStore((state) => state.zoom);
	const center = useStore((state) => state.center);

	useEffect(() => {
		if (initialized.current) return;
		initialized.current = true;

		const state = useStore.getState();
		const categories = state.categories();
		const associatedRisks = state.associatedRisks;

		const url = new URL(window.location);
		verifySearchParams(url);
		const [savedCategory, savedLayer] = getInitialCategoryAndLayer(
			url,
			categories,
			associatedRisks,
		);
		const savedZoom = getInitialZoom(url);
		const savedCenter = getInitialCenter(url);
		const categoryNavigation = {};
		categories.forEach((c) => {
			categoryNavigation[c] = c === savedCategory;
		});
		state.setCategoryNavigation(categoryNavigation);
		state.setCategory(savedCategory);

		const riskNavigation = {};
		associatedRisks[savedCategory].forEach((r) => {
			riskNavigation[r] = r === savedLayer;
		});
		state.setRiskNavigation(riskNavigation);

		const bands = state.riskOptions[savedLayer].bands;
		const bandIndex = savedLayer === "lethal_heat" ? bands.length - 1 : 0;
		state.setRiskBands(bands);
		state.setBandIndex(bandIndex);
		state.setBand(bands[bandIndex]);
		state.setRisk(savedLayer);

		state.setZoom(savedZoom);
		state.setCenter(savedCenter);

		// prevent back button
		// https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event
		window.history.pushState(null, null, url);
		window.onpopstate = () => window.history.go(1);
	}, []);

	useEffect(() => {
		if (!map) return;

		const timer = setTimeout(() => {
			const state = useStore.getState();
			const center = state.center;
			const zoom = state.zoom;
			map.easeTo({ center, zoom: parseFloat(zoom), duration: 0 });
		}, 0);

		return () => clearTimeout(timer);
	}, [map]);

	useEffect(() => {
		if (!map) return;

		const state = useStore.getState();
		const setCenter = state.setCenter;
		const setZoom = state.setZoom;

		const handleMoveEnd = () => {
			const zoom = map.getZoom().toFixed(2);
			const center = [
				parseFloat(map.getCenter().lng.toFixed(2)),
				parseFloat(map.getCenter().lat.toFixed(2)),
			];
			setZoom(zoom);
			setCenter(center);
		};
		map.on("moveend", handleMoveEnd);
		return () => map.off("moveend", handleMoveEnd);
	}, [map]);

	useEffect(() => {
		const nextUrl =
			`${pathname}?category=${category.replace(" ", "-")}&layer=${risk}&zoom=${zoom}&center=${center.join(",")}`.replace(
				"%2C",
				",",
			);
		if (window.location.pathname + window.location.search === nextUrl) return;
		router.replace(nextUrl, undefined, { shallow: true });
	}, [category, risk, zoom, center, pathname, router]);

	return null;
};

export default Router;
