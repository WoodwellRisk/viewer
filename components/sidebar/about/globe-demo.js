import { Graticule, Minimap, Path } from "@carbonplan/minimaps";
import { equirectangular } from "@carbonplan/minimaps/projections";
import { useEffect, useState } from "react";
import { useThemeUI } from "theme-ui";

const GlobeDemo = ({ showGraticule }) => {
	const { theme } = useThemeUI();
	const [opacity, setOpacity] = useState(0.2);

	useEffect(() => {
		showGraticule === false ? setOpacity(0.0) : setOpacity(0.2);
	}, [showGraticule]);

	return (
		<Minimap projection={equirectangular}>
			<Path
				stroke={theme.colors.primary}
				source={"https://cdn.jsdelivr.net/npm/world-atlas@2/land-50m.json"}
				feature={"land"}
			/>
			<Graticule stroke={theme.colors.primary} opacity={opacity} />
		</Minimap>
	);
};

export default GlobeDemo;
