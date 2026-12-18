// BFSNE27GS S11 LogoBump1_FrameRush_Dark: Logo bumper 1 in the dark look (for video segments). Owner: B.
// Same shot as S01 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S01_LogoBump1_FrameRush.jsx";
export const meta = { ...base, shot: "S11", name: "LogoBump1_FrameRush_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
