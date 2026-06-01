/** 与欢迎页 CTA 一致：悬停果冻弹跳；减少动效时改为轻微上移 */
export const jellyHoverClass =
  "transition-[transform,box-shadow,filter] duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:hover:animate-jelly-bounce motion-reduce:hover:-translate-y-0.5 motion-reduce:transition-transform motion-reduce:duration-300";

/** 列表卡片：仅用 transform/shadow，避免果冻 keyframes 导致整列重绘 */
export const jellyHoverCard =
  "motion-safe:transition-[transform,box-shadow] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[0_14px_34px_rgba(15,23,42,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0";
