import css from "./NetSearchButton.module.css";

/**
 * 全ページの一番上の帯に置く「7サイトをまとめて検索」（6サイト共通。正本は ops/kit/netsearch）。
 * 本体（/net-search.js）は最初に押されたときだけ読み込む。キーボードの「/」と Ctrl（⌘）+K でも開く。
 * data-net-search を付けた要素は、どこに置いてもこの検索を開く（値は最初に入れておく言葉）。
 */
const LOADER = `(function(){if(window.__nxs)return;window.__nxs=1;var p;function go(q,h){p=p||new Promise(function(a,b){var s=document.createElement('script');s.src='/net-search.js?v=d1041be4';s.onload=a;s.onerror=function(){p=0;b()};document.head.appendChild(s)});p.then(function(){manapickSearch.open(q)},function(){if(h)location.href=h})}document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-net-search]');if(!b||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();go(b.getAttribute('data-net-search'),b.getAttribute('href'))},true);document.addEventListener('keydown',function(e){var t=e.target;if(e.isComposing)return;if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!t.isContentEditable)){e.preventDefault();go('')}})})();(function(){/* 2027年元日（日本時間）だけ、おみくじを出す */if(new Date(Date.now()+324e5).toISOString().slice(0,10)!=='2027-01-01')return;setTimeout(function(){var s=document.createElement('script');s.src='/omikuji.js?v=3';s.async=true;document.head.appendChild(s)},1200)})()`;

export default function NetSearchButton() {
  return (
    <>
      <button type="button" className={css.open} data-net-search="" aria-label="7サイトをまとめて検索">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" /></svg>
        <span className={css.long}>7サイトをまとめて検索</span>
        <span className={css.short}>検索</span>
        <kbd aria-hidden="true">/</kbd>
      </button>
      <script dangerouslySetInnerHTML={{ __html: LOADER }} />
    </>
  );
}
