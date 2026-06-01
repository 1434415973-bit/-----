import type { FeedPost } from "@/data/mockPosts";
import type { DomeImageItem } from "@/components/DomeGallery";

function clipText(s: string, max: number) {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max).trim()}…`;
}

/** 小红书式卡片头图区（两区统一建站灵感观感） */
const COVER_IDEA =
  "linear-gradient(155deg, #fff5f5 0%, #ffe8ec 38%, #ffd4dd 100%)";

/** 穹顶球体上：白卡片 + 顶栏渐变，摘要与建站区一致 */
export function domeCardFromPost(p: FeedPost): DomeImageItem {
  const raw = p.excerpt?.trim() || p.body;
  const subtitle = clipText(raw, 56);

  return {
    postId: p.id,
    card: {
      badge: "灵感",
      title: p.title,
      subtitle,
      footer: `♥ ${p.likes}    ·    💬 ${p.comments}`,
      coverBg: COVER_IDEA,
      variant: "idea",
    },
  };
}
