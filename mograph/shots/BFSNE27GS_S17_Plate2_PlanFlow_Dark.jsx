// BFSNE27GS S17 Plate2_PlanFlow_Dark: Sessions backplate 2 in the dark look (for video segments). Owner: B.
// Same shot as S07 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S07_Plate2_PlanFlow.jsx";
export const meta = { ...base, shot: "S17", name: "Plate2_PlanFlow_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
