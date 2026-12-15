import { Box, Text } from "theme-ui";
import { useStore } from "../../store/index";
import Content from "./content.js";

function About({ mobile }) {
	const showAbout = useStore((state) => state.showAbout);
	const setShowAbout = useStore((state) => state.setShowAbout);
	const toggleAbout = () => setShowAbout(!showAbout);

	return (
		<Box
			className="desktop-about-container"
			sx={{
				display: showAbout ? "initial" : "hidden",
				position: "absolute",
				flexBasis: "100%",
				zIndex: 200,
				borderStyle: "solid",
				borderWidth: 0,
				borderRightWidth: showAbout ? 1 : 0,
				borderColor: "muted",
				height: "100%",
				left: 0,
				backgroundColor: "background",
				maxWidth: "450px",
				transform: showAbout ? "translateX(0px)" : "translateX(-100%)",
				overflowY: "scroll",
			}}
		>
			<Box
				sx={{
					pt: [4],
					mx: [3, 4, 5, 6],
					mb: 2,
				}}
			>
				{!mobile && (
					<Box
						onClick={toggleAbout}
						sx={{
							cursor: "pointer",
							"&:hover > #arrow": {
								color: "primary",
							},
							"&:hover > #label": {
								color: "primary",
							},
						}}
					>
						<Text
							id="arrow"
							sx={{
								display: "inline-block",
								position: "relative",
								fontSize: ["20px"],
								color: "secondary",
								top: "1px",
								mr: [2],
								transition: "color 0.15s",
							}}
						>
							←
						</Text>
						<Box
							as="span"
							id="label"
							sx={{
								transition: "color 0.15s",
								fontSize: [2, 2, 2, 3],
								color: "secondary",
							}}
						>
							Back
						</Box>
					</Box>
				)}

				<Box
					sx={{
						position: "relative",
						top: "-3px",
					}}
				>
					<Content />
				</Box>
			</Box>
		</Box>
	);
}

export default About;
