// BFSNE27GS S13 LogoBump3_Extruded3D_Dark: Logo bumper 3 in the dark look (for video segments). Owner: B.
// Same shot as S03 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S03_LogoBump3_Extruded3D.jsx";
export const meta = { ...base, shot: "S13", name: "LogoBump3_Extruded3D_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
