// BFSNE27GS S19 Plate4_LayeredPanels_Dark: Sessions backplate 4 in the dark look (for video segments). Owner: B.
// Same shot as S09 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S09_Plate4_LayeredPanels.jsx";
export const meta = { ...base, shot: "S19", name: "Plate4_LayeredPanels_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
