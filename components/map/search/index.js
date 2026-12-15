// Adapted from Carbonplan's <Input /> component:
// https://github.com/carbonplan/components/blob/main/src/input.js

import { XCircle } from "@carbonplan/icons";
import { useMapbox } from "@carbonplan/maps";
import { forwardRef, useEffect } from "react";
import { Box, IconButton } from "theme-ui";
import { useStore } from "../../store/index";
import SearchUI from "./search-ui";

const Search = () => {
	const { map } = useMapbox();

	const showSearch = useStore((state) => state.showSearch);
	const setShowSearch = useStore((state) => state.setShowSearch);

	useEffect(() => {
		if (!map || showSearch) return;

		const state = useStore.getState();
		const setSearchText = state.setSearchText;
		const setResults = state.setResults;
		const setLookup = state.setLookup;
		const setLatitude = state.setLatitude;
		const setLongitude = state.setLongitude;
		const setLatitudeInput = state.setLatitudeInput;
		const setLongitudeInput = state.setLongitudeInput;
		const setCoordinates = state.setCoordinates;
		const setBbox = state.setBbox;
		const place = state.place;
		const setPlace = state.setPlace;

		if (place && map.getLayer(place)) {
			map.removeLayer(place);
		}

		setSearchText("");
		setPlace(null);
		setCoordinates(null);
		setBbox(null);
		setLookup(null);
		setResults([]);
		setLatitudeInput("");
		setLongitudeInput("");
		setLatitude("");
		setLongitude("");
	}, [map, showSearch]);

	return (
		<Box
			sx={{
				display: ["none", "flex", "flex", "flex"],
				position: "absolute",
				color: "primary",
				left: [13],
				top: [50],
			}}
		>
			<IconButton
				aria-label="search map"
				onClick={() => {
					setShowSearch(!showSearch);
				}}
				sx={{ stroke: "primary", cursor: "pointer", width: 34, height: 34 }}
			>
				{!showSearch && (
					<svg
						aria-hidden="true"
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 24 24"
						width="34"
						height="34"
						strokeWidth="1.75"
						fill="none"
					>
						<circle cx="12" cy="12" r="10" />
						<circle cx="10" cy="10" r="3" />
						<line x1="12" x2="17" y1="12" y2="17" />
					</svg>
				)}
				{showSearch && <XCircle sx={{ strokeWidth: 1.75, width: 26, height: 26 }} />}
			</IconButton>

			{showSearch && <SearchUI />}
		</Box>
	);
};

export default forwardRef(Search);
