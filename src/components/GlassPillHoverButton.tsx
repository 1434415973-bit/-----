import type { ButtonHTMLAttributes } from "react";
import {
  forwardRef,
} from "react";
import { jellyHoverClass } from "@/lib/jellyHover";
import "./GlassPillHover.css";

/** 不改变外层 Glass 样式；悬停时仅保留果冻弹跳与缩放效果，移除原有的深色展开动效 */
export const GlassPillHoverButton = forwardRef<
  HTMLButtonElement,
  {
    label: string;
    ease?: string;
    prefersReducedMotion?: boolean;
  } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "dangerouslySetInnerHTML"
  >
>(function GlassPillHoverButton(
  {
    label,
    className = "",
    type = "button",
    disabled,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={`glass-pill-hover group ${jellyHoverClass} hover:scale-105 active:scale-95 ${className}`.trim()}
      {...rest}
    >
      <span className="glass-pill-hover__label relative z-10 transition-transform duration-300">
        {label}
      </span>
    </button>
  );
});
