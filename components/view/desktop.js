import { Flex } from "theme-ui";
import RiskMap from "../map";
import Sidebar from "../sidebar";
import About from "../sidebar/about";

function Desktop() {
	return (
		<Flex
			sx={{
				position: "absolute",
				left: 0,
				right: 0,
				top: 0,
				bottom: 0,
				flexDirection: ["column", "row", "row"],
				overflow: "hidden",
				margin: "auto",
			}}
		>
			<Sidebar />

			<About mobile={false} />

			<RiskMap mobile={false} />
		</Flex>
	);
}

export default Desktop;
