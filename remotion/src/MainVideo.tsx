import { AbsoluteFill } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import { PersistentBackground } from "./components/PersistentBackground";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Dashboard } from "./scenes/Scene2Dashboard";
import { Scene3Features } from "./scenes/Scene3Features";
import { Scene4SmartAI } from "./scenes/Scene4SmartAI";
import { Scene5Value } from "./scenes/Scene5Value";
import { Scene6Ending } from "./scenes/Scene6Ending";

const t25 = springTiming({ config: { damping: 200 }, durationInFrames: 25 });
const t30 = springTiming({ config: { damping: 200 }, durationInFrames: 30 });

export const MainVideo: React.FC = () => (
  <AbsoluteFill>
    <PersistentBackground />
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={150}><Scene1Hook /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t25} />
      <TransitionSeries.Sequence durationInFrames={160}><Scene2Dashboard /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={t25} />
      <TransitionSeries.Sequence durationInFrames={150}><Scene3Features /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t25} />
      <TransitionSeries.Sequence durationInFrames={140}><Scene4SmartAI /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t25} />
      <TransitionSeries.Sequence durationInFrames={120}><Scene5Value /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t30} />
      <TransitionSeries.Sequence durationInFrames={160}><Scene6Ending /></TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
