// BFSNE27GS S18 Plate3_TileField_Dark: Sessions backplate 3 in the dark look (for video segments). Owner: B.
// Same shot as S08 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S08_Plate3_TileField.jsx";
export const meta = { ...base, shot: "S18", name: "Plate3_TileField_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
