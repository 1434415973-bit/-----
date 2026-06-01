import brandMarkUrl from "@/assets/brand-mark.png";

/** 站内统一品牌角标（小尺寸容器内使用），图源见 `src/assets/brand-mark.png`。 */
export function IdeaFlowLogoSvg({ className = "" }: { className?: string }) {
  return (
    <img
      src={brandMarkUrl}
      alt=""
      role="presentation"
      decoding="async"
      draggable={false}
      className={`pointer-events-none object-contain ${className}`}
    />
  );
}
