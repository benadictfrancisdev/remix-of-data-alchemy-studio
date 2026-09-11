import MarketingBackground, { type AmbientVariant } from "@/components/singularity/MarketingBackground";

const SpaceBackground = ({ variant = "horizon" }: { variant?: AmbientVariant }) => {
  return <MarketingBackground variant={variant} />;
};

export default SpaceBackground;
