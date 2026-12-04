// Remotion entry for the vivid master renderer. One composition, "Shot", that plays a Lottie file.
// The Lottie JSON arrives as inputProps.animationData; size, fps and length come from the Lottie itself.
// Rendered by scripts/render.mjs (ProRes 4444 masters, PNG frames for the V3 check).
import React from "react";
import { registerRoot, Composition, AbsoluteFill } from "remotion";
import { Lottie } from "@remotion/lottie";

const Shot = ({ animationData }) => (
  <AbsoluteFill>
    {/* Fixed-size box: lottie-web's inline <svg> otherwise makes the div a few px taller than the comp,
        and preserveAspectRatio "meet" then centres the drawing 2 px low. */}
    {animationData ? (
      <Lottie animationData={animationData} loop={false} renderer="svg"
        style={{ width: "100%", height: "100%", lineHeight: 0, overflow: "hidden" }} />
    ) : null}
  </AbsoluteFill>
);

const Root = () => (
  <Composition
    id="Shot"
    component={Shot}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={1}
    defaultProps={{ animationData: null }}
    calculateMetadata={({ props }) => {
      const a = props.animationData;
      if (!a) return {};
      return { width: a.w, height: a.h, fps: a.fr, durationInFrames: Math.round(a.op - a.ip) };
    }}
  />
);

registerRoot(Root);
