// Remotion entry for code-built shots (mograph renderer; mograph/README.md). One composition, "Mograph",
// that plays the shot module named by inputProps.shot (mograph/shots/<JOB>_S##_<ShortName>.jsx).
// Size comes from inputProps.width/height (jobs/specs.json via scripts/mograph.mjs), else the shot's design size;
// fps and length come from the shot's meta. Rendered by scripts/mograph.mjs.
import React from "react";
import { registerRoot, Composition, staticFile } from "remotion";

const ctx = require.context("../mograph/shots", false, /\.jsx$/);
export const SHOTS = {};
for (const k of ctx.keys()) {
  const m = /^\.\/([A-Z0-9]+_S\d{2,}_[A-Za-z0-9_]+)\.jsx$/.exec(k);
  if (m) SHOTS[m[1]] = ctx(k);
}

const Mograph = ({ shot, assets }) => {
  const mod = SHOTS[shot];
  if (!mod) throw new Error(`no mograph shot '${shot}' in mograph/shots/ (have: ${Object.keys(SHOTS).join(", ")})`);
  const urls = Object.fromEntries(Object.entries(assets || {}).map(([k, v]) => [k, staticFile(v)]));
  const Shot = mod.default;
  return <Shot meta={mod.meta} assets={urls} />;
};

const Root = () => (
  <Composition
    id="Mograph"
    component={Mograph}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={1}
    defaultProps={{ shot: Object.keys(SHOTS)[0] || "", assets: {}, width: null, height: null }}
    calculateMetadata={({ props }) => {
      const mod = SHOTS[props.shot];
      if (!mod) return {};
      const m = mod.meta;
      return {
        width: props.width || m.design.width,
        height: props.height || m.design.height,
        fps: m.fps,
        durationInFrames: Math.round(m.seconds * m.fps),
      };
    }}
  />
);

registerRoot(Root);
