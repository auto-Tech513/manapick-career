"use client";

import Link from "next/link";
import { useState } from "react";
import { usePointsState } from "@/lib/usePointsState";
import { readPoints, writePoints, POINTS_SITE, type PointsRedemption } from "@/lib/points";
import { trackEvent } from "@/lib/analytics";
import { PREMIUM_API_ORIGIN } from "@/lib/premium-api";
import { premiumProducts, REDEEMABLE_SLUGS, REDEEM_COST } from "@/lib/premium-products";

// ポイント交換UI（指示233拡張 C-9。ai の components/PointsPanel.tsx の交換節を career の部品に合わせて移植）。
// - 交換の実発行は Worker 側の対応表追加（C-8）とクーポン発行（C-7）が前提。前提が揃うまでは
//   受け口がエラーを返し、その場合はポイントを差し引かず、理由をこの画面に表示する（差し引きは発行成功の後だけ）。
// - 流れは ai と同一：スクリーンショット必須 → POST /points/redeem → 成功時点で 500pt 差し引き＋履歴記録
//   → GA4 points_redeem（{product_slug, site}。site は POINTS_SITE = "career"）→ POST /points/screenshot。
// - 交換履歴のデータ形（productSlug／code／redeemedAt／screenshotSent）は既存の共通形式のまま使う。

const SCREENSHOT_MAX_BYTES = 1_000_000;

type Shot = { base64: string; mime: string; name: string };
type RedeemState = { phase: "idle" | "working" | "done" | "error"; message?: string; code?: string };

export default function PointsRedeemSection() {
  const points = usePointsState();
  const [shots, setShots] = useState<Record<string, Shot | null>>({});
  const [shotErrors, setShotErrors] = useState<Record<string, string>>({});
  const [redeemStates, setRedeemStates] = useState<Record<string, RedeemState>>({});

  const balance = points.ready ? points.state.balance : 0;
  const toNextRedeem = Math.max(0, REDEEM_COST - balance);
  const products = premiumProducts.filter((product) => REDEEMABLE_SLUGS.includes(product.slug));
  const productName = (slug: string) => premiumProducts.find((product) => product.slug === slug)?.name ?? slug;

  const onShotChange = (slug: string, file: File | null) => {
    setShotErrors((cur) => ({ ...cur, [slug]: "" }));
    if (!file) {
      setShots((cur) => ({ ...cur, [slug]: null }));
      return;
    }
    if (file.type !== "image/jpeg" && file.type !== "image/png") {
      setShotErrors((cur) => ({ ...cur, [slug]: "JPEGまたはPNGの画像を選んでください。" }));
      return;
    }
    if (file.size > SCREENSHOT_MAX_BYTES) {
      setShotErrors((cur) => ({ ...cur, [slug]: "画像が大きすぎます（1MB以下にしてください）。" }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result ?? "");
      const base64 = url.includes(",") ? url.slice(url.indexOf(",") + 1) : "";
      if (!base64) {
        setShotErrors((cur) => ({ ...cur, [slug]: "画像を読み取れませんでした。別の画像で試してください。" }));
        return;
      }
      setShots((cur) => ({ ...cur, [slug]: { base64, mime: file.type, name: file.name } }));
    };
    reader.onerror = () => setShotErrors((cur) => ({ ...cur, [slug]: "画像を読み取れませんでした。別の画像で試してください。" }));
    reader.readAsDataURL(file);
  };

  const redeem = async (slug: string) => {
    const shot = shots[slug];
    if (!shot) {
      setRedeemStates((cur) => ({
        ...cur,
        [slug]: { phase: "error", message: "先に、このポイント画面のスクリーンショット（画像）を選んでください。交換の記録として必須です。" }
      }));
      return;
    }
    if (readPoints().balance < REDEEM_COST) {
      setRedeemStates((cur) => ({ ...cur, [slug]: { phase: "error", message: `ポイントが足りません（${REDEEM_COST}pt必要です）。` } }));
      return;
    }
    setRedeemStates((cur) => ({ ...cur, [slug]: { phase: "working" } }));
    let code: string;
    try {
      const res = await fetch(`${PREMIUM_API_ORIGIN}/points/redeem`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ site: POINTS_SITE, product_slug: slug })
      });
      if (res.status === 429) {
        setRedeemStates((cur) => ({
          ...cur,
          [slug]: { phase: "error", message: "発行の間隔制限に達しました。時間をおいてから再度お試しください。ポイントは差し引かれていません。" }
        }));
        return;
      }
      if (!res.ok) throw new Error(`redeem ${res.status}`);
      const body = (await res.json()) as { code?: string };
      if (!body.code) throw new Error("redeem response");
      code = body.code;
    } catch {
      setRedeemStates((cur) => ({
        ...cur,
        [slug]: { phase: "error", message: "コードを発行できませんでした。ポイントは差し引かれていません。時間をおいて再度お試しください。" }
      }));
      return;
    }
    // スクリーンショットは記録として後続で送る（発行の成否には影響しない。ai と同じ順序）
    let screenshotSent = false;
    let shotNote = "";
    try {
      const sres = await fetch(`${PREMIUM_API_ORIGIN}/points/screenshot`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ site: POINTS_SITE, product_slug: slug, code, image: shot.base64, mime: shot.mime })
      });
      screenshotSent = sres.ok;
      shotNote = sres.ok ? "スクリーンショットも記録しました。" : "スクリーンショットの記録はできませんでしたが、発行したコードはそのまま使えます。";
    } catch {
      shotNote = "スクリーンショットの記録はできませんでしたが、発行したコードはそのまま使えます。";
    }
    // 発行できた時点で 500pt を差し引き、履歴に残す
    const current = readPoints();
    if (current.balance >= REDEEM_COST) {
      const redemption: PointsRedemption = { productSlug: slug, code, redeemedAt: new Date().toISOString(), screenshotSent };
      const next = { ...current, balance: current.balance - REDEEM_COST, redemptions: [...current.redemptions, redemption], updatedAt: new Date().toISOString() };
      writePoints(next);
      points.save(next);
    }
    trackEvent("points_redeem", { product_slug: slug, site: POINTS_SITE });
    setRedeemStates((cur) => ({
      ...cur,
      [slug]: {
        phase: "done",
        code,
        message: `100%割引コードを発行し、${REDEEM_COST}ptを差し引きました。${shotNote}コードは購入手続きの画面で入力してください（1回だけ使えます）。`
      }
    }));
  };

  return (
    <section aria-labelledby="points-redeem-title">
      <h2 id="points-redeem-title">プレミアムと交換する（{REDEEM_COST}pt）</h2>
      <p>
        交換すると、対象商品にだけ使える100%割引コード（1回限り）が発行され、{REDEEM_COST}pt を差し引きます。交換の記録として、このポイント画面のスクリーンショット（画像）の添付が必須です。発行に失敗したときはポイントを差し引きません。
      </p>
      {products.map((product) => {
        const state = redeemStates[product.slug] ?? { phase: "idle" as const };
        const canRedeem = balance >= REDEEM_COST && state.phase !== "working";
        return (
          <div key={product.slug}>
            <p>
              <strong>{product.name}</strong>（{product.price.toLocaleString("ja-JP")}円の商品）
            </p>
            <div>
              <label htmlFor={`points-shot-${product.slug}`}>ポイント画面のスクリーンショット（JPEG/PNG・1MBまで）</label>
              <input id={`points-shot-${product.slug}`} type="file" accept="image/jpeg,image/png" onChange={(e) => onShotChange(product.slug, e.target.files?.[0] ?? null)} />
            </div>
            {shots[product.slug] ? <p>選択中：{shots[product.slug]?.name}</p> : null}
            {shotErrors[product.slug] ? (
              <p role="alert">{shotErrors[product.slug]}</p>
            ) : null}
            <p>
              <button type="button" disabled={!canRedeem} onClick={() => void redeem(product.slug)}>
                {state.phase === "working" ? "発行しています…" : `${REDEEM_COST}pt で交換する`}
              </button>
              {balance < REDEEM_COST ? <> あと {toNextRedeem} pt で交換できます。</> : null}
            </p>
            {state.phase === "error" ? <p role="alert">{state.message}</p> : null}
            {state.phase === "done" ? (
              <div role="status">
                <p>{state.message}</p>
                <p>
                  割引コード：<strong>{state.code}</strong>
                </p>
                <p>
                  <Link href={`/premium/${product.slug}/`}>商品ページへ進み、購入手続きでこのコードを入力してください</Link>
                </p>
              </div>
            ) : null}
          </div>
        );
      })}
      {points.state.redemptions.length ? (
        <div>
          <h3>交換の履歴</h3>
          <ul>
            {points.state.redemptions.map((redemption, index) => (
              <li key={`${redemption.code}-${index}`}>
                {productName(redemption.productSlug)}：コード <strong>{redemption.code}</strong>（{redemption.redeemedAt.slice(0, 10)}）
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
