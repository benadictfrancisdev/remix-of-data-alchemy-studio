import { Composition } from "remotion";
import { ReelsVideo } from "./ReelsVideo";

export const ReelsRoot = () => (
  <Composition
    id="reels"
    component={ReelsVideo}
    durationInFrames={450}
    fps={30}
    width={1080}
    height={1920}
  />
);
