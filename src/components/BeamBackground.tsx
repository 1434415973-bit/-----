export type BeamBackgroundVariant = "viewport" | "container";

type BeamBackgroundProps = {
  variant?: BeamBackgroundVariant;
  className?: string;
  /** 关闭光束呼吸动画（信息流页建议关，省持续重绘） */
  animateBeams?: boolean;
};

/** 深色斜向光束 + 微网格（落地页背景；container 用于信息流栏局部铺满） */
export default function BeamBackground({
  variant = "viewport",
  className,
  animateBeams = true,
}: BeamBackgroundProps) {
  const rootClass =
    variant === "viewport"
      ? "pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-transparent"
      : "pointer-events-none absolute inset-0 z-0 min-h-full overflow-hidden bg-transparent";

  return (
    <div className={className ? `${rootClass} ${className}` : rootClass}>
      <div
        className="absolute inset-0"
        aria-hidden
        style={{
          background: `
            radial-gradient(ellipse 90% 55% at 50% -15%, rgba(0,0,0,0.03), transparent 55%),
            radial-gradient(ellipse 45% 40% at 85% 30%, rgba(0,0,0,0.02), transparent 55%),
            radial-gradient(ellipse 50% 45% at 10% 60%, rgba(0,0,0,0.02), transparent 50%),
            linear-gradient(180deg, #ffffff 0%, #ffffff 100%)
          `,
        }}
      />
      <div
        className={
          animateBeams
            ? "absolute -left-[20%] top-[-10%] h-[120%] w-[70%] skew-x-[-14deg] motion-safe:animate-beam-breathe motion-reduce:opacity-[0.35]"
            : "absolute -left-[20%] top-[-10%] h-[120%] w-[70%] skew-x-[-14deg] opacity-[0.32]"
        }
        aria-hidden
        style={{
          background:
            "linear-gradient(115deg, transparent 38%, rgba(0,0,0,0.02) 49.5%, rgba(0,0,0,0.04) 50%, rgba(0,0,0,0.02) 51%, transparent 62%)",
        }}
      />
      <div
        className={
          animateBeams
            ? "absolute -right-[25%] top-[5%] h-full w-[55%] skew-x-[-18deg] motion-safe:animate-beam-breathe-slow motion-reduce:opacity-[0.22]"
            : "absolute -right-[25%] top-[5%] h-full w-[55%] skew-x-[-18deg] opacity-[0.2]"
        }
        aria-hidden
        style={{
          background:
            "linear-gradient(118deg, transparent 40%, rgba(0,0,0,0.01) 50%, transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:64px_64px] opacity-[0.12]"
        aria-hidden
      />
    </div>
  );
}
