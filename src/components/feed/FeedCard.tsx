import type { FeedPost } from "@/data/mockPosts";
import GlassSurface from "@/components/GlassSurface";
import { formatLikeCount } from "@/lib/formatLikeCount";
import { GLASS_CTA_OUTER_FEED, GLASS_CTA_SWEEP } from "@/lib/glassCta";
import { useSocial } from "@/context/SocialContext";
import { jellyHoverClass } from "@/lib/jellyHover";

type FeedCardProps = {
  post: FeedPost;
  onOpen: (post: FeedPost) => void;
};

export function FeedCard({ post, onOpen }: FeedCardProps) {
  const { openProfile } = useSocial();
  const badge = "建站";
  const initial = post.author.trim().slice(0, 1) || "?";

  const handleAuthorClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openProfile(post.author);
  };

  return (
    <button
      type="button"
      onClick={() => onOpen(post)}
      className={GLASS_CTA_OUTER_FEED}
    >
      <GlassSurface
        variant="frost"
        width="100%"
        height="auto"
        borderRadius={15}
        blur={17}
        backgroundOpacity={0.8}
        saturation={1.02}
        className="w-full min-w-0 text-neutral-900 [border-color:rgba(0,0,0,0.08)] shadow-[0_4px_12px_rgba(0,0,0,0.03)]"
        contentClassName="!flex !w-full min-w-0 !flex-col !items-stretch !justify-start !p-0 relative overflow-hidden rounded-[15px]"
      >
        <span className={GLASS_CTA_SWEEP} aria-hidden />
        <div className="relative z-[1] min-h-[132px] w-full min-w-0 space-y-2 bg-black/22 px-3 pb-3 pt-3 backdrop-blur-[2px]">
          <div className="flex items-center justify-end">
            <span className="shrink-0 rounded-full border border-white/22 bg-black/35 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm backdrop-blur-md">
              {badge}
            </span>
          </div>
          <h3 className="line-clamp-1 text-sm font-bold text-neutral-900 sm:text-base">
            {post.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-neutral-600 sm:text-sm">
            {post.excerpt || post.body}
          </p>
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleAuthorClick}
              className={`flex min-w-0 items-center gap-2 transition-opacity hover:opacity-80 ${jellyHoverClass}`}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/10 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm"
                aria-hidden
              >
                {initial}
              </span>
              <span className="truncate text-[12px] text-neutral-500">
                {post.author}
              </span>
            </button>
            <span
              className="flex shrink-0 items-center gap-0.5 text-[12px] font-medium text-neutral-500"
              aria-label={`${post.likes} 赞`}
            >
              <svg
                className="h-3.5 w-3.5 text-zinc-500 group-hover:text-white motion-safe:transition-colors"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              {formatLikeCount(post.likes)}
            </span>
          </div>
        </div>
      </GlassSurface>
    </button>
  );
}
