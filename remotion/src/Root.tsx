import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";

// 6 scenes: 150+160+150+140+120+160 = 880
// Minus 5 transitions × 25 + 1×30 = 155
// Total: ~750 frames = 25 seconds
export const RemotionRoot = () => (
  <Composition
    id="main"
    component={MainVideo}
    durationInFrames={750}
    fps={30}
    width={1920}
    height={1080}
  />
);
