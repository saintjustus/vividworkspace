// BFSNE27GS S14 LogoBump4_TileWave_Dark: Logo bumper 4 in the dark look (for video segments). Owner: B.
// Same shot as S04 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S04_LogoBump4_TileWave.jsx";
export const meta = { ...base, shot: "S14", name: "LogoBump4_TileWave_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
