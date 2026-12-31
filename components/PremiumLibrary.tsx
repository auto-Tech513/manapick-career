"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { PremiumReader, readable } from "./premium/PremiumApp";
import { PREMIUM_API_ORIGIN, parsePaidBody, type PaidBlock, type PremiumProduct } from "@/lib/premium-api";

// 購入者ページの中身（/premium/library/）。ai の components/PremiumLibrary.tsx を career の部品・体裁に合わせて移植。
// 静的な器だけを配信し、本文は購入者配信の Worker から Cookie つきで取る（配送方式 (a) 本文型）。
// 有料本文はビルド出力・HTML・RSC に入らない。本文の D1 登録は C-6 の範囲（前提）。
// 補完 (b)：本文を表示した画面から、本文そのものをテキストファイルとしてブラウザ内で生成して保存できる
// （テンプレート・チェックリストをコピーして使う形の補助。サーバー側の新しい配送は作らない＝(c) は不採用）。

type Library = { email: string; products: { product: string; purchasedAt: string }[]; refunded: string[]; items: { slug: string; product: string; title: string; updatedAt: string }[] };
type Item = { slug: string; product: string; title: string; body: string; updatedAt: string };
type Phase = "loading" | "login" | "library" | "error";

const NOTICES: Record<string, { title: string; text: string }> = {
  purchased: { title: "購入が完了しました。", text: "この端末では、このまま購入者ページを開けます。別の端末では、購入時のメールのリンクか、このページのログインから開けます。" },
  pending: { title: "決済の確認がまだ取れていません。", text: "決済が終わっていれば、購入時のメールアドレスにログイン用のリンクが届きます。数分たっても届かないときは、下のフォームから送り直してください。" },
  "link-expired": { title: "このリンクは使えません。", text: "有効期限が切れたか、使える回数を超えました。購入時のメールアドレスを入れて、ログイン用のリンクを送り直してください。" },
  refunded: { title: "返金済みの購入です。", text: "返金した購入は閲覧できません。ほかに購入済みの商品があれば、下からログインして開けます。" },
  "return-error": { title: "購入の確認ができませんでした。", text: "購入時のメールのリンクから開くか、下のフォームからログイン用のリンクを送ってください。" }
};

const ERRORS: Record<string, string> = {
  refunded: "この商品は返金済みのため、閲覧できません。",
  not_purchased: "この商品は購入していないため、閲覧できません。",
  not_found: "この本文は見つかりませんでした。一覧から選び直してください。",
  network: "一時的に表示できません。時間をおいて、もう一度開いてください。"
};

/** 購入日（D1 は UTC の ISO 形式）を日本時間の日付にする */
function jstDate(iso: string) {
  const time = Date.parse(iso);
  return Number.isNaN(time) ? iso.slice(0, 10) : new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function api(path: string, init: RequestInit = {}) {
  return fetch(`${PREMIUM_API_ORIGIN}${path}`, { ...init, credentials: "include", cache: "no-store" });
}

function readQuery(search: string) {
  const params = new URLSearchParams(search);
  const item = params.get("item") || "";
  return { state: params.get("state") || "", item: /^[a-z0-9][a-z0-9-]{0,79}$/.test(item) ? item : "" };
}

const QUERY_EVENT = "manapick-premium-query";
function subscribeQuery(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(QUERY_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(QUERY_EVENT, onChange);
  };
}
function navigate(url: string, replace = false) {
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(QUERY_EVENT));
}

/** 行内：**強調**・`コード`・[文字](https の URL) だけを扱う。HTML は文字として出す */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index}>{m[1]}</strong>);
    else if (m[2]) out.push(<code key={m.index}>{m[2]}</code>);
    else out.push(<a key={m.index} href={m[4]} target="_blank" rel="noopener noreferrer">{m[3]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function PaidBody({ blocks }: { blocks: PaidBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (block.type === "h2") return <h2 key={index}>{inline(block.text)}</h2>;
        if (block.type === "h3") return <h3 key={index}>{inline(block.text)}</h3>;
        if (block.type === "p") return <p key={index}>{inline(block.text)}</p>;
        if (block.type === "ol")
          return (
            <ol key={index}>
              {block.items.map((item, i) => (
                <li key={i}>{inline(item)}</li>
              ))}
            </ol>
          );
        if (block.type === "ul")
          return (
            <ul key={index}>
              {block.items.map((item, i) => (
                <li key={i}>{inline(item)}</li>
              ))}
            </ul>
          );
        if (block.type === "table")
          return (
            <table key={index}>
              <thead>
                <tr>
                  {block.head.map((cell, i) => (
                    <th scope="col" key={i}>
                      {inline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c}>{inline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        if (block.type === "code")
          return (
            <pre key={index}>
              <code>{block.text}</code>
            </pre>
          );
        return null;
      })}
    </>
  );
}

// 補完 (b) ブラウザ内生成：表示中の本文をテキストファイルとしてこの端末に保存する（サーバーにファイルは置かない）
function BodyDownloadButton({ slug, title, body }: { slug: string; title: string; body: string }) {
  function download() {
    const text = `${title}\n\n${body}`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  return (
    <p>
      この本文をテキストファイルとして保存できます（テンプレートやチェックリストをコピーして使うときの補助です）。
      <br />
      <button type="button" onClick={download}>
        本文をテキストファイルで保存
      </button>
    </p>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await api("/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div role="status">
        <strong>受け付けました。</strong>
        <p>購入記録のあるメールアドレスなら、ログイン用のリンクを送りました（有効期限は30分）。届かないときは迷惑メールフォルダを確かめ、購入時のメールアドレスで送り直してください。</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit}>
      <div>
        <input type="email" required inputMode="email" autoComplete="email" placeholder="you@example.com" aria-label="購入時のメールアドレス" value={email} onChange={(e) => setEmail(e.target.value)} />{" "}
        <button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "送信中…" : "ログイン用のリンクを送る"}
        </button>
      </div>
      {status === "error" ? <p role="alert">送信できませんでした。メールアドレスを確かめて、もう一度お試しください。</p> : null}
    </form>
  );
}

export default function PremiumLibrary({ products }: { products: PremiumProduct[] }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [dismissed, setDismissed] = useState(false);
  const [library, setLibrary] = useState<Library | null>(null);
  const [loaded, setLoaded] = useState<{ slug: string; item?: Item; error?: string } | null>(null);
  const query = useSyncExternalStore(subscribeQuery, () => window.location.search, () => "");
  const { state, item: itemSlug } = readQuery(query);
  const notice = !dismissed && NOTICES[state] ? state : "";
  const current = loaded && loaded.slug === itemSlug ? loaded : null;
  const nameOf = useCallback((slug: string) => products.find((p) => p.slug === slug)?.name ?? slug, [products]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api("/v1/library");
        if (!alive) return;
        if (res.status === 401) return setPhase("login");
        if (!res.ok) return setPhase("error");
        const data = (await res.json()) as Library;
        if (!alive) return;
        setLibrary(data);
        setPhase("library");
      } catch {
        if (alive) setPhase("error");
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (phase !== "library" || !itemSlug) return;
    let alive = true;
    (async () => {
      try {
        const res = await api(`/v1/item/${itemSlug}`);
        const data = (await res.json().catch(() => ({}))) as { item?: Item; error?: string };
        if (!alive) return;
        if (res.status === 401) return setPhase("login");
        if (res.ok && data.item) setLoaded({ slug: itemSlug, item: data.item });
        else setLoaded({ slug: itemSlug, error: ERRORS[data.error ?? ""] ?? ERRORS.network });
      } catch {
        if (alive) setLoaded({ slug: itemSlug, error: ERRORS.network });
      }
    })();
    return () => {
      alive = false;
    };
  }, [phase, itemSlug]);

  function open(slug: string) {
    navigate(slug ? `?item=${slug}` : window.location.pathname);
    window.scrollTo({ top: 0 });
  }

  async function logout() {
    try {
      await api("/logout", { method: "POST" });
    } finally {
      setLibrary(null);
      setDismissed(true);
      navigate(window.location.pathname, true);
      setPhase("login");
    }
  }

  const item = current?.item ?? null;
  const itemError = current?.error ?? "";

  return (
    <>
      {notice && NOTICES[notice] ? (
        <section aria-label="お知らせ">
          <p role="status">
            <strong>{NOTICES[notice].title}</strong>
            {NOTICES[notice].text}
          </p>
        </section>
      ) : null}
      {phase === "loading" ? (
        <section aria-label="読み込み中">
          <p role="status">読み込み中…</p>
        </section>
      ) : null}
      {phase === "error" ? (
        <section aria-label="表示できません">
          <p role="alert">
            <strong>一時的に表示できません。</strong>時間をおいて、このページを開き直してください。
          </p>
        </section>
      ) : null}
      {phase === "login" ? (
        <section aria-labelledby="premium-login-heading">
          <h2 id="premium-login-heading">メールのリンクで開く</h2>
          <p>購入時のメールアドレスにログイン用のリンクを送ります。リンクを開いた端末で、購入者ページが開けるようになります（30日間）。</p>
          <LoginForm />
        </section>
      ) : null}
      {phase === "library" && library ? (
        <>
          {itemSlug ? null : (
          <section aria-label="ログイン中のアカウント">
            <h2>ログイン中</h2>
            <p>
              {library.email}
              <br />
              共有の端末では、使い終わったらログアウトしてください。{" "}
              <button type="button" onClick={logout}>
                ログアウト
              </button>
            </p>
          </section>
          )}
          {itemSlug ? (
            <section aria-labelledby="premium-item-heading">
              <p>
                <Link
                  href="/premium/library/"
                  onClick={(e) => {
                    e.preventDefault();
                    open("");
                  }}
                >
                  ← 購入者ページの一覧に戻る
                </Link>
              </p>
              {item ? (
                <>
                  <p>
                    {nameOf(item.product)}／更新 {item.updatedAt}
                  </p>
                  <h2 id="premium-item-heading">{item.title}</h2>
                  <BodyDownloadButton slug={item.slug} title={item.title} body={item.body} />
                  <PremiumReader product={item.product} body={item.body}><PaidBody blocks={parsePaidBody(readable(item.body))} /></PremiumReader>
                </>
              ) : itemError ? (
                <p role="alert" id="premium-item-heading">
                  <strong>{itemError}</strong>
                </p>
              ) : (
                <p role="status" id="premium-item-heading">
                  読み込み中…
                </p>
              )}
            </section>
          ) : (
            <section aria-labelledby="premium-owned-heading">
              <h2 id="premium-owned-heading">購入済みの商品</h2>
              {library.products.length ? (
                <>
                  {library.products.map(({ product, purchasedAt }) => {
                    const entries = library.items.filter((entry) => entry.product === product);
                    return (
                      <article key={product}>
                        <p>購入日 {jstDate(purchasedAt)}</p>
                        <h3>{nameOf(product)}</h3>
                        {entries.length ? (
                          <ul>
                            {entries.map((entry) => (
                              <li key={entry.slug}>
                                <Link
                                  href={`?item=${entry.slug}`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    open(entry.slug);
                                  }}
                                >
                                  {entry.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p>
                            <strong>本文は準備中です。</strong>用意できたら、このページに表示されます。
                          </p>
                        )}
                      </article>
                    );
                  })}
                </>
              ) : (
                <p>
                  <strong>閲覧できる商品がありません。</strong>
                  {library.refunded.length ? "返金済みの購入は閲覧できません。" : "購入した後に、購入時のメールのリンクから開いてください。"}
                </p>
              )}
            </section>
          )}
        </>
      ) : null}
    </>
  );
}
