import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";

// 24 seconds at 30fps = 720 frames
export const RemotionRoot: React.FC = () => (
  <Composition
    id="main"
    component={MainVideo}
    durationInFrames={672}
    fps={30}
    width={1920}
    height={1080}
  />
);
