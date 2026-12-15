import { colormaps, useThemedColormap } from "@carbonplan/colormaps";
import { customColormaps } from "./colormaps";
import { useStore } from "./index";

const themedColormaps = new Set(colormaps.map((d) => d.name));
const defaultColormap = "fire";

const useColormap = () => {
	const risk = useStore((state) => state.risk);
	const colormapName = useStore((state) => state.colormapName)();

	// if the colormap name is one of the theme's colormaps, create a colormap for it
	// otherwise, use the custom colormap we have created for that layer
	const themedName = themedColormaps.has(colormapName) ? colormapName : defaultColormap;

	const themedColormap = useThemedColormap(
		themedName,
		risk === "lethal_heat" ? { count: 8 } : undefined,
	);

	if (risk === "lethal_heat" || risk.startsWith("tc") || risk === "slr") {
		return themedColormap.slice(0).reverse();
	}
	if (risk.startsWith("cdd") || risk.startsWith("hdd")) {
		return themedColormap.slice(0).reverse().slice(10, -10);
	}
	if (risk.startsWith("tavg") || risk.startsWith("cf")) return customColormaps[colormapName];

	return themedColormap;
};

export default useColormap;
