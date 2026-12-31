import type { ReactNode } from "react";
import type { Icon as IconName, View } from "./view";

// 商品の表紙・100円玉・小さな絵（すべて自前の SVG。画像ファイルは使わない）。
const wide = (s: string) => Array.from(s).reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 0.6 : 1), 0);

/** 表紙の絵。f＝文字の色、a＝差し色、b＝地の色 */
const MOTIF: Record<string, (f: string, a: string, b: string) => ReactNode> = {
  quiz: (f, a, b) => (
    <g>
      {[[34, 236], [34, 280], [120, 214], [120, 258], [120, 300], [206, 258]].map(([x, y], i, all) => all.slice(i + 1).filter(([x2]) => x2 - x === 86).map(([x2, y2]) => <line key={`${i}-${x2}-${y2}`} x1={x} y1={y} x2={x2} y2={y2} stroke={f} strokeOpacity=".5" strokeWidth="2.5" />))}
      {[[34, 236], [34, 280], [120, 214], [120, 300]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="13" fill={f} />)}
      <circle cx="120" cy="258" r="15" fill="none" stroke={a} strokeWidth="5" strokeDasharray="6 6" />
      <circle cx="200" cy="258" r="22" fill={a} /><path d="m190 258 8 8 14-16" fill="none" stroke={b} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  excel: (f, a, b) => (
    <g>
      <rect x="26" y="196" width="180" height="110" rx="4" fill={f} />
      {[222, 250, 278].map((y) => <line key={y} x1="26" x2="206" y1={y} y2={y} stroke={b} strokeOpacity=".35" strokeWidth="2" />)}
      {[86, 146].map((x) => <line key={x} x1={x} x2={x} y1="196" y2="306" stroke={b} strokeOpacity=".35" strokeWidth="2" />)}
      <rect x="26" y="196" width="180" height="26" rx="4" fill={b} fillOpacity=".22" />
      <rect x="86" y="250" width="60" height="28" fill={a} stroke={b} strokeWidth="4" />
      <path d="M150 262h30l10-34h22a10 10 0 0 1 0 0" fill="none" stroke={a} strokeWidth="0" />
      <path d="M44 296c26 0 26-54 52-54s26 54 52 54 26-22 44-34" fill="none" stroke={b} strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  pen: (f, a, b) => (
    <g>
      <rect x="28" y="196" width="150" height="112" fill={f} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={35 + c * 28} y={202 + r * 26} width="24" height="22" fill="none" stroke={b} strokeOpacity=".55" strokeWidth="1.8" />))}
      {["要", "件", "→", "効", "果"].map((t, i) => <text key={t} x={47 + i * 28} y="219" textAnchor="middle" fontSize="16" fontWeight="800" fill={b}>{t}</text>)}
      <g transform="rotate(38 168 250)"><rect x="156" y="176" width="24" height="86" rx="4" fill={a} /><path d="M156 262h24l-12 34z" fill={f} stroke={b} strokeWidth="3" /><path d="M164 285h8l-4 11z" fill={b} /></g>
    </g>
  ),
  ledger: (f, a, b) => (
    <g>
      <path d="M24 306h186" stroke={f} strokeWidth="4" />
      {[[34, 40], [70, 62], [106, 52], [142, 88]].map(([x, h]) => <rect key={x} x={x} y={304 - h} width="26" height={h} fill={f} />)}
      <rect x="178" y="194" width="26" height="110" fill={a} />
      <path d="M36 246 82 224l36 12 36-40" fill="none" stroke={a} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="191" cy="186" r="0" fill={b} />
    </g>
  ),
  shield: (f, a, b) => (
    <g>
      <path d="M117 186 190 206v36c0 34-30 56-73 70-43-14-73-36-73-70v-36z" fill={f} />
      <text x="92" y="262" textAnchor="middle" fontSize="44" fontWeight="900" fill={b}>あ</text><text x="144" y="262" textAnchor="middle" fontSize="44" fontWeight="900" fill={b}>A</text>
      <circle cx="184" cy="288" r="24" fill={a} /><text x="184" y="300" textAnchor="middle" fontSize="34" fontWeight="900" fill={b}>?</text>
    </g>
  ),
  batch: (f, a, b) => (
    <g>
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x="28" y={192 + i * 30} width="178" height="24" rx="4" fill={f} fillOpacity={i === 2 ? 1 : 0.16} /><rect x="60" y={200 + i * 30} width={i === 2 ? 0 : 96 - i * 14} height="8" rx="4" fill={f} fillOpacity=".75" />{i === 2 ? <><circle cx="44" cy={204 + i * 30} r="8" fill="#ff5a4d" /><text x="62" y={210 + i * 30} fontSize="15" fontWeight="800" fill={b}>答えが空っぽ</text></> : <path d={`m38 ${204 + i * 30} 5 5 8-10`} fill="none" stroke={a} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}</g>)}
    </g>
  ),
  ruler: (f, a, b) => (
    <g>
      <rect x="62" y="188" width="78" height="124" rx="12" fill={f} /><rect x="70" y="200" width="62" height="98" fill={b} fillOpacity=".16" />
      <rect x="76" y="208" width="44" height="10" rx="3" fill={b} fillOpacity=".7" /><rect x="76" y="232" width="124" height="38" rx="4" fill={a} stroke={b} strokeWidth="3" />
      {[104, 132, 160, 182].map((x) => <line key={x} x1={x} x2={x} y1="232" y2="270" stroke={b} strokeWidth="2" />)}
      <path d="M140 200v104" stroke={b} strokeWidth="3" strokeDasharray="5 5" />
    </g>
  ),
  resume: (f, a, b) => (
    <g>
      <rect x="44" y="186" width="134" height="124" fill={f} />
      <circle cx="152" cy="212" r="0" fill={b} /><rect x="136" y="196" width="30" height="36" fill={b} fillOpacity=".22" /><circle cx="151" cy="209" r="6.5" fill={b} /><path d="M140 232c0-16 22-16 22 0z" fill={b} />
      <rect x="56" y="198" width="60" height="10" rx="2" fill={b} />{[216, 246, 262].map((y, i) => <rect key={y} x="56" y={y} width={[66, 108, 92][i]} height="6" rx="3" fill={b} fillOpacity=".35" />)}
      <rect x="52" y="274" width="118" height="26" rx="4" fill={a} /><text x="111" y="293" textAnchor="middle" fontSize="16" fontWeight="900" fill={b}>月120件</text>
    </g>
  ),
  route: (f, a, b) => (
    <g>
      <path d="M36 300c60 0 26-44 78-44s30-50 88-50" fill="none" stroke={f} strokeWidth="13" strokeLinecap="round" /><path d="M36 300c60 0 26-44 78-44s30-50 88-50" fill="none" stroke={b} strokeWidth="2.5" strokeDasharray="7 8" />
      {[[36, 300, "退"], [114, 256, "14"], [200, 206, "入"]].map(([x, y, t], i) => <g key={i}><circle cx={x as number} cy={y as number} r="21" fill={i === 1 ? f : a} stroke={i === 1 ? a : f} strokeWidth="4" /><text x={x as number} y={(y as number) + 7} textAnchor="middle" fontSize="18" fontWeight="900" fill={i === 1 ? a : f}>{t}</text></g>)}
    </g>
  ),
  dict: (f, a, b) => (
    <g>
      <path d="M117 212c-24-16-58-16-86-8v96c28-8 62-8 86 8 24-16 58-16 86-8v-96c-28-8-62-8-86 8z" fill={f} /><path d="M117 212v96" stroke={b} strokeWidth="3" />
      <text x="73" y="266" textAnchor="middle" fontSize="23" fontWeight="900" fill={b}>みなす</text>{[230, 246, 262, 278].map((y, i) => <rect key={y} x="130" y={y} width={[58, 50, 58, 34][i]} height="6" rx="3" fill={b} fillOpacity=".4" />)}
      <path d="M176 186h20v44l-10-9-10 9z" fill={a} />
    </g>
  ),
  clock: (f, a, b) => (
    <g>
      <circle cx="117" cy="250" r="62" fill={f} /><path d="M117 250V188A62 62 0 0 1 176 270z" fill={a} />
      <circle cx="117" cy="250" r="62" fill="none" stroke={f} strokeWidth="8" />{[0, 90, 180, 270].map((d) => <line key={d} x1="117" y1="196" x2="117" y2="206" stroke={b} strokeWidth="5" transform={`rotate(${d} 117 250)`} />)}
      <path d="M117 208v42l34 14" fill="none" stroke={b} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  building: (f, a, b) => (
    <g>
      <rect x="40" y="186" width="118" height="124" fill={f} /><rect x="52" y="198" width="50" height="66" fill={b} fillOpacity=".9" />{[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={60 + c * 20} y={206 + r * 18} width="12" height="10" fill={a} />))}
      <rect x="112" y="200" width="36" height="7" rx="3" fill={b} fillOpacity=".4" /><rect x="112" y="216" width="28" height="7" rx="3" fill={b} fillOpacity=".4" />
      <rect x="52" y="276" width="76" height="10" fill={a} stroke={b} strokeWidth="2" /><rect x="52" y="292" width="48" height="10" fill={b} fillOpacity=".3" />
      <circle cx="176" cy="270" r="26" fill={a} stroke={b} strokeWidth="6" /><path d="m194 290 18 18" stroke={a} strokeWidth="11" strokeLinecap="round" />
    </g>
  ),
  calc: (f, a, b) => (
    <g>
      <rect x="58" y="184" width="118" height="128" rx="10" fill={f} /><rect x="70" y="196" width="94" height="28" fill={b} /><text x="158" y="218" textAnchor="end" fontSize="21" fontWeight="900" fill={f}>7.4%</text>
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={70 + c * 25} y={233 + r * 24} width="19" height="17" rx="3" fill={c === 3 ? a : "#fff"} />))}
    </g>
  )
};

export function Cover({ v, className }: { v: View; className?: string }) {
  const [b, f, a] = v.theme;
  const size = v.cover.map((t) => Math.min(37, 172 / wide(t)));
  return (
    <svg className={className} viewBox="0 0 252 340" role="img" aria-label={`${v.cover.join(" ")}（${v.tag}）の表紙`}>
      <path d="M20 14h216v314H20z" fill="#d5d6de" /><path d="M18 11h214v314H18z" fill="#fff" stroke="#c4c6d0" /><path d="M16 9h212v313H16z" fill="#f1f1f5" stroke="#c4c6d0" />
      <g transform="translate(8 6)">
        <path d="M0 0h216v314H0z" fill={b} /><path d="M0 0h12v314H0z" fill="#000" fillOpacity=".22" /><path d="M12 0h2v314h-2z" fill="#fff" fillOpacity=".25" />
        <text x="28" y={40 + size[0] * 0.45} fontSize={size[0]} fontWeight="900" fill={f}>{v.cover[0]}</text>
        <text x="28" y={48 + size[0] + size[1] * 0.62} fontSize={size[1]} fontWeight="900" fill={f}>{v.cover[1]}</text>
        <g transform="translate(28 128)"><rect width={wide(v.tag) * 23 + 22} height="38" fill={a} /><text x="11" y="28" fontSize="23" fontWeight="900" fill={b === "#f2bd00" ? "#fff" : b}>{v.tag}</text></g>
        {MOTIF[v.motif](f, a, b)}
      </g>
    </svg>
  );
}

export function Coin({ className }: { className?: string }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <svg className={className} viewBox="0 0 100 100" role="img" aria-label="100円">
      <circle cx="50" cy="51.5" r="48" fill="#8f949e" /><circle cx="50" cy="49" r="48" fill="#dfe2e8" /><circle cx="50" cy="49" r="48" fill="none" stroke="#a9aeb9" strokeWidth="2.5" strokeDasharray="1.6 2.2" /><circle cx="50" cy="49" r="42" fill="#eef0f4" stroke="#b9bdc8" strokeWidth="1.5" />
      <g transform="translate(50 26)" fill="#cfd3dc">{petals.map((d) => <ellipse key={d} cx="0" cy="-5" rx="3.6" ry="5.6" transform={`rotate(${d})`} />)}</g>
      <text x="50" y="65" textAnchor="middle" fontSize="33" fontWeight="900" fill="#23262e" letterSpacing="-1.5">100</text><text x="50" y="81" textAnchor="middle" fontSize="14" fontWeight="900" fill="#23262e">円</text>
    </svg>
  );
}

const ICON: Record<IconName, string> = {
  check: "M4 12.5 9.5 18 20 6.5", chart: "M4 20h16M7 20v-6M12 20V5M17 20v-9", repeat: "M5 11a7 7 0 0 1 12-4l2 2M19 13a7 7 0 0 1-12 4l-2-2M19 4v5h-5M5 20v-5h5", book: "M12 6c-2.5-1.6-5.5-2-8-1.5v14c2.500-.5 5.500 0 8 1.500 2.500-1.500 5.500-2 8-1.500v-14C17.500 4 14.500 4.400 12 6zM12 6v14", pen: "M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM14 6.500l3.500 3.500",
  copy: "M9 8h11v12H9zM5 16H4V4h11v1", calendar: "M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4M8 14.500h2M14 14.500h2", search: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 20.500 20.500", print: "M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z", shield: "M12 3.500 19.500 6v5.500c0 4.500-3 7.500-7.500 9-4.500-1.500-7.500-4.500-7.500-9V6zM8.500 12l2.500 2.500 4.500-5",
  chat: "M4 5h16v11h-9l-4.500 4v-4H4zM8 9h8M8 12.500h5", building: "M5 20.500V4h9v16.500M14 9h5v11.500M3 20.500h18M8 8h3M8 12h3M8 16h3", list: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1", card: "M8 7h12v13H8zM4 16V4h11", calc: "M6 3.500h12v17H6zM9 7h6v3H9zM9 14h.500M14.500 14h.500M9 17.500h.500M14.500 17.500h.500", phone: "M7 3h10v18H7zM11 18h2"
};
export function Glyph({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[name]} /></svg>;
}
