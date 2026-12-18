// BFSNE27GS S20 Plate5_LockupRibbon_Dark: Sessions backplate 5 in the dark look (for video segments). Owner: B.
// Same shot as S10 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S10_Plate5_LockupRibbon.jsx";
export const meta = { ...base, shot: "S20", name: "Plate5_LockupRibbon_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
