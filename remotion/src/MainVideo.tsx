import { AbsoluteFill } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import { StarField } from "./components/StarField";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Problem } from "./scenes/Scene2Problem";
import { Scene3Solution } from "./scenes/Scene3Solution";
import { Scene4Upload } from "./scenes/Scene4Upload";
import { Scene5Analysis } from "./scenes/Scene5Analysis";
import { Scene6Chat } from "./scenes/Scene6Chat";
import { Scene7Decisions } from "./scenes/Scene7Decisions";
import { Scene8Closing } from "./scenes/Scene8Closing";

const t20 = springTiming({ config: { damping: 200 }, durationInFrames: 20 });

export const MainVideo = () => (
  <AbsoluteFill style={{ background: "#0A0A1A" }}>
    <StarField />
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={150}><Scene1Hook /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={120}><Scene2Problem /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={120}><Scene3Solution /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={120}><Scene4Upload /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={120}><Scene5Analysis /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={120}><Scene6Chat /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom" })} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={90}><Scene7Decisions /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t20} />
      <TransitionSeries.Sequence durationInFrames={90}><Scene8Closing /></TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
