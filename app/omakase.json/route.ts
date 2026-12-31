import { guides, publishedNews } from "@/content/editorial";

// 記事の終わりの「おまかせ3本」（components/Omakase.tsx）が、押されたときだけ読む題名の一覧。ニュースは新しい120本まで
export const dynamic = "force-static";

export function GET() {
  const news = [...publishedNews].slice(0, 120).map((item) => [`/news/${item.slug}/`, item.title, "ニュース"]);
  const rest = guides.map((guide) => [`/guide/${guide.slug}/`, guide.title, "ガイド"]);
  return Response.json([...news, ...rest], { headers: { "Cache-Control": "public, max-age=3600" } });
}
