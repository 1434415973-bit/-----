export type FeedZone = "idea" | "voice" | "mine";

export type FeedPost = {
  id: string;
  zone: FeedZone;
  title: string;
  body: string;
  excerpt?: string;
  tags?: string[];
  coverGradient: string;
  likes: number;
  comments: number;
  author: string;
  createdLabel: string;
  imageUrl?: string;
};

const gIdea = "linear-gradient(180deg, #ececec 0%, #e0e0e0 55%, #d4d4d4 100%)";
const gMix = "linear-gradient(180deg, #e8e8e8 0%, #dddddd 50%, #d0d0d0 100%)";

export const MOCK_POSTS: FeedPost[] = [
  {
    id: "m1",
    zone: "idea",
    title: "星图博客 Starmap",
    excerpt: "按星座归档读书笔记的极简博客",
    body: "一个只用来放读书笔记的个人站：每篇文章对应一颗「星」，封面是手绘星图。希望交互尽量轻，打开像翻纸质笔记本。技术上想试试 Astro + 手写 SVG 动画。",
    tags: ["博客", "Astro", "动效"],
    coverGradient: gIdea,
    likes: 128,
    comments: 14,
    author: "夜航船",
    createdLabel: "2天前",
    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: "m2",
    zone: "idea",
    title: "食堂今日碳排放",
    excerpt: "用开玩笑的方式展示食堂菜谱碳足迹",
    body: "在学校食堂大屏上显示今日菜品「笑死碳排」排名，底色是温暖的插画而不是说教。数据来自估算 + 学生投票修正，图一乐为主，顺带点环保意识。",
    tags: ["工具", "校园", "数据"],
    coverGradient: gMix,
    likes: 89,
    comments: 22,
    author: "毛豆",
    createdLabel: "4天前"
  },
  {
    id: "m3",
    zone: "voice",
    title: "今天只想发呆",
    excerpt: "把所有待办折叠进抽屉，假装它们不存在",
    body: "把所有待办折叠进抽屉，假装它们不存在。窗台上多肉又长歪了，和我一样躺平。不需要效率，只需要空气和阳光。",
    coverGradient: gIdea,
    likes: 42,
    comments: 6,
    author: "匿名风筝",
    createdLabel: "6小时前"
  },
  {
    id: "m4",
    zone: "idea",
    title: "枕边白噪音协作集",
    excerpt: "一起投稿「雨声 / 地铁 / 咖啡馆」拼盘",
    body: "每个人上传 30s 环境音，系统自动混成一条长效白噪音流。界面要像老式收音机旋钮，旋到哪个城市听哪个众筹来的声音。",
    tags: ["音频", "协作", "实验"],
    coverGradient: gIdea,
    likes: 256,
    comments: 31,
    author: "海风",
    createdLabel: "1周前"
  }
];
