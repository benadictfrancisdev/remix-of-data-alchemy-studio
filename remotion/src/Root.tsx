import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";

// 8 scenes, ~30 seconds at 30fps
// Scene durations: 150+120+120+120+120+120+90+90 = 930
// Minus 7 transitions of 20 frames each = 930-140 = 790
export const RemotionRoot = () => (
  <Composition
    id="main"
    component={MainVideo}
    durationInFrames={790}
    fps={30}
    width={1920}
    height={1080}
  />
);
