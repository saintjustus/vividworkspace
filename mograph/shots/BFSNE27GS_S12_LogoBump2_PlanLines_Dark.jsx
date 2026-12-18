// BFSNE27GS S12 LogoBump2_PlanLines_Dark: Logo bumper 2 in the dark look (for video segments). Owner: B.
// Same shot as S02 (edit it there); only meta.look differs.
import Shot, { meta as base } from "./BFSNE27GS_S02_LogoBump2_PlanLines.jsx";
export const meta = { ...base, shot: "S12", name: "LogoBump2_PlanLines_Dark", look: "dark", title: base.title.replace("(light)", "(dark)") };
export default Shot;
