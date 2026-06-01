import { useState } from "react";
import type { CSSProperties, ImgHTMLAttributes, PointerEvent as ReactPointerEvent } from "react";

type Props = {
  src: string;
} & Pick<
  ImgHTMLAttributes<HTMLImageElement>,
  "alt" | "width" | "height" | "decoding" | "fetchPriority" | "className" | "onError" | "onLoad"
>;

/**
 * 位图动效 + 悬停外发光；黄脸眨动与弹跳，无麻绳装饰。
 */
export function AnimatedMascotLogo({ src, alt, className, onError, onLoad, ...imgRest }: Props) {
  const [isHovering, setIsHovering] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType && event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    setIsHovering(true);
    setLook({
      x: Math.max(-0.5, Math.min(0.5, x)),
      y: Math.max(-0.5, Math.min(0.5, y)),
    });
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    setLook({ x: 0, y: 0 });
  };

  const mascotVars = {
    "--mascot-look-x": `${look.x.toFixed(3)}`,
    "--mascot-look-y": `${look.y.toFixed(3)}`,
    "--mascot-hover": isHovering ? "1" : "0",
  } as CSSProperties;

  return (
    <div
      className={[
        "mascot-root group relative mx-auto w-max max-w-full cursor-default",
        "transition-[transform] duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        "motion-safe:hover:animate-jelly-bounce motion-reduce:hover:-translate-y-1 motion-reduce:transition-transform motion-reduce:duration-300",
      ].join(" ")}
      style={mascotVars}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={handlePointerLeave}
    >
      <div className="mascot-boost [transform:translateZ(0)] will-change-transform">
        <div className="relative [perspective:1000px]">
          <div className="mascot-tilt relative [transform-style:preserve-3d]">
            <img
              src={src}
              alt={alt}
              onLoad={onLoad}
              onError={onError}
              className={[
                "mascot-face relative z-[1] block w-fit max-w-full object-contain antialiased [image-rendering:auto] [backface-visibility:hidden] transition-[filter,transform] duration-500",
                className,
              ]
                .filter(Boolean)
                .join(" ")}
              {...imgRest}
            />
          </div>
        </div>
      </div>

      <style>{`
        .mascot-root {
          --mascot-look-x: 0;
          --mascot-look-y: 0;
          --mascot-hover: 0;
          padding: clamp(0.1rem, 0.5vw, 0.4rem) clamp(0.2rem, 1vw, 0.6rem) clamp(0.2rem, 1vw, 0.6rem);
        }


        .mascot-boost {
          position: relative;
          z-index: 1;
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (hover: hover) and (pointer: fine) {
          .mascot-root:hover .mascot-boost {
            transform: scale(1.05);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .mascot-root:hover .mascot-boost {
            transform: none;
          }
        }

        .mascot-tilt {
          animation: mascot-bounce 2.4s ease-in-out infinite;
        }
        @media (hover: hover) and (pointer: fine) {
          .mascot-root:hover .mascot-tilt {
            animation-duration: 1.6s;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .mascot-tilt {
            animation: mascot-bounce-gentle 3.4s ease-in-out infinite;
          }
        }
        @keyframes mascot-bounce {
          0%,
          100% {
            transform: translateY(0) rotate(0deg) scale(1);
            filter: brightness(1) saturate(1);
          }
          20% {
            transform: translateY(-7px) rotate(-2.5deg) scale(1.04);
            filter: brightness(1.08) saturate(1.08);
          }
          40% {
            transform: translateY(2px) rotate(2.5deg) scale(1.07);
            filter: brightness(1.1) saturate(1.1);
          }
          60% {
            transform: translateY(-4px) rotate(-1.2deg) scale(1.03);
            filter: brightness(1.04) saturate(1.04);
          }
        }
        @keyframes mascot-bounce-gentle {
          0%,
          100% {
            transform: translateY(0) scale(1);
          }
          50% {
            transform: translateY(-3px) scale(1.02);
          }
        }

        @media (hover: hover) and (pointer: fine) {
          .mascot-root:hover .mascot-face {
            filter: brightness(1.08) contrast(1.02) saturate(1.15) hue-rotate(5deg);
            transform: scale(1.03) translateY(-2px);
          }
        }
      `}</style>
    </div>
  );
}
