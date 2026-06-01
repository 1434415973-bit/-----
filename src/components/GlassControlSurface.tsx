import type { ReactNode } from "react";
import GlassSurface from "@/components/GlassSurface";

type GlassControlSurfaceProps = {
  children: ReactNode;
  /** 与 Tailwind rounded-* 对齐：pill=9999，胶囊条≈8–12 */
  borderRadius?: number;
  /** 外层玻璃不切果冻/位移溢出 */
  allowOverflow?: boolean;
  width?: number | string;
  height?: number | string;
  className?: string;
  contentClassName?: string;
};

/**
 * 顶栏控件用 frost 磨砂玻璃（仅 backdrop-blur + 半透明底）。
 * 不用位移 SVG 滤镜，避免多实例 ResizeObserver / 大面积 GPU 合成导致掉帧。
 */
export default function GlassControlSurface({
  borderRadius = 9999,
  allowOverflow = false,
  width = "100%",
  height = "auto",
  className = "",
  contentClassName = "",
  children,
}: GlassControlSurfaceProps) {
  return (
    <GlassSurface
      variant="frost"
      allowOverflow={allowOverflow}
      width={width}
      height={height}
      borderRadius={borderRadius}
      blur={12}
      backgroundOpacity={0.9}
      saturation={1.05}
      className={`shadow-sm transition-shadow ${className}`.trim()}
      contentClassName={`!p-0 relative ${contentClassName}`.trim()}
    >
      {children}
    </GlassSurface>
  );
}
