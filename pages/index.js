import { useBreakpointIndex } from "@theme-ui/match-media";
import { useEffect, useState } from "react";
import { Box, useColorMode } from "theme-ui";

import { Desktop, Meta, Mobile } from "../components/view/index";

function Index() {
	const isWide = useBreakpointIndex() > 0;
	const [expanded, _setExpanded] = useState(false);
	const [_colorMode, setColorMode] = useColorMode();

	useEffect(() => {
		setColorMode("light");
	}, [setColorMode]);

	return (
		<>
			<Meta />

			{isWide && <Desktop />}
			{!isWide && (
				<Box sx={{ display: ["initial", "none", "none", "none"], overflow: "hidden" }}>
					<Mobile expanded={expanded} />
				</Box>
			)}
		</>
	);
}

export default Index;
