/** 简短展示点赞数（如 7.6万），用于信息流卡片 */
export function formatLikeCount(n: number): string {
  if (n >= 10000) {
    const w = n / 10000;
    const s = w >= 10 ? w.toFixed(0) : w.toFixed(1).replace(/\.0$/, "");
    return `${s}万`;
  }
  if (n >= 1000) {
    const k = n / 1000;
    const s = k >= 10 ? k.toFixed(0) : k.toFixed(1).replace(/\.0$/, "");
    return `${s}k`;
  }
  return String(n);
}
