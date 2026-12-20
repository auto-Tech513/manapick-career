import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import PointsPanel from "@/components/PointsPanel";
import { siteOpenGraph } from "@/lib/site";

export const metadata: Metadata = {
  title: "ポイント・スタンプラリー",
  description:
    "manapick careerのポイント画面。残高と連続閲覧日数、6サイト共通スタンプラリーの進捗の確認と、機種変更のための書き出し・読み込みができます。",
  alternates: { canonical: "/points/" },
  openGraph: siteOpenGraph("/points/")
};

export default function PointsPage() {
  return (
    <InfoPage
      eyebrow="POINTS"
      title="ポイント・スタンプラリー"
      path="/points/"
      lead="サイトを見たり記事を共有したりするとポイントがたまります。残高とスタンプラリーの進捗はこの画面で確認できます。"
    >
      <PointsPanel />
    </InfoPage>
  );
}
