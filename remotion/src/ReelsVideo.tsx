import { AbsoluteFill } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import { ReelsBackground } from "./reels/ReelsBackground";
import { ReelsHook } from "./reels/ReelsHook";
import { ReelsUpload } from "./reels/ReelsUpload";
import { ReelsProcessing } from "./reels/ReelsProcessing";
import { ReelsDashboard } from "./reels/ReelsDashboard";

const t20 = springTiming({ config: { damping: 200 }, durationInFrames: 20 });

export const ReelsVideo: React.FC = () => (
  <AbsoluteFill>
    <ReelsBackground />
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={100}>
        <ReelsHook />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={120}>
        <ReelsUpload />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom" })} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={90}>
        <ReelsProcessing />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={200}>
        <ReelsDashboard />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
