import { Composition } from "remotion";
import { Automation } from "./Automation";
import { Online } from "./Online";
import { Ads } from "./Ads";
import { Apps } from "./Apps";

/* four 8-second clips that open the four theory topics of the WT2 · Technology lesson deck */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="clip-automation" component={Automation} durationInFrames={240} fps={30} width={1280} height={720} />
      <Composition id="clip-online" component={Online} durationInFrames={240} fps={30} width={1280} height={720} />
      <Composition id="clip-ads" component={Ads} durationInFrames={240} fps={30} width={1280} height={720} />
      <Composition id="clip-apps" component={Apps} durationInFrames={240} fps={30} width={1280} height={720} />
    </>
  );
};
