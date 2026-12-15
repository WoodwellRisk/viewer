import { Divider } from "theme-ui";

const SidebarDivider = ({ sx }) => {
	return (
		<Divider
			sx={{
				width: "100%",
				my: [4],
				...sx,
			}}
		/>
	);
};

export default SidebarDivider;
