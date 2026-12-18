// BFSNE27GS S16 Plate1_FramingField_Dark: Sessions backplate 1 in the dark look (for video segments). Owner: B.
// Same shot as S06 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S06_Plate1_FramingField.jsx";
export const meta = { ...base, shot: "S16", name: "Plate1_FramingField_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
