// BFSNE27GS S15 LogoBump5_FramePortal_Dark: Logo bumper 5 in the dark look (for video segments). Owner: B.
// Same shot as S05 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S05_LogoBump5_FramePortal.jsx";
export const meta = { ...base, shot: "S15", name: "LogoBump5_FramePortal_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
