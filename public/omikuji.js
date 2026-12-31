/* 2027年元日だけの「おみくじ」（日本時間 2027-01-01 の1日だけ読み込まれる）。正本: ops/kit/omikuji
   1サイトにつき1回だけ引ける。結果はこの端末の中（localStorage）にだけ残し、引き直しはできない。 */
(function () {
  "use strict";
  if (window.__omikuji) return; window.__omikuji = 1;
  var H = location.hostname, KEY = "omikuji-2027", W = window, D = document;
  var K = W.__OMK_SITE || (/saincho/.test(H) ? "saincho" : /^ai\./.test(H) ? "ai" : /^license\./.test(H) ? "license" : /^career\./.test(H) ? "career" : /^company\./.test(H) ? "company" : /^politics\./.test(H) ? "politics" : "manapick");
  var RANK = ["大吉", "中吉", "小吉", "吉", "半吉", "末吉", "凶", "大凶"], WEIGHT = [22, 17, 15, 18, 9, 11, 5, 3];
  var NUM = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  // 色: 主役・主役の上の文字・紙・箱の濃い色。items は [項目, 上位の運勢の言葉, ほかの運勢の言葉]
  var S = {
    manapick: { name: "manapick", box: "学びくじ", c: "#1f3a8a", on: "#fff", paper: "#f7f4ea", deep: "#14265c", art: '<path d="M12 46 40 18l10 10-28 28-13 3z" fill="#ffd84d"/><path d="m40 18 5-5 10 10-5 5z" fill="#d95b48"/><path d="m9 59 3-13 10 10z" fill="#14265c"/>',
      say: ["学んだことが、次々とつながる年。はじめの一本を今日見れば、春には人に教えています。", "続けるほど、楽しくなる年。週に一度の学びが、秋に大きな自信へ変わります。", "短い動画を、毎日ひとつ。その小さな積み重ねが、だれにも負けない力になります。", "気になっていたことを、始めるのによい年。完ぺきな準備は、いりません。", "半分わかれば、もう十分。残りの半分は、やりながら見えてきます。", "花が咲くのは、少しあと。いま植えた学びほど、長く役に立ちます。", "のびしろは、今年いちばん。わからないと言えた日から、ぐんぐん伸びます。", "めったに出ない、大きな当たり年の入口。ここからは、上がる道だけが続きます。"],
      items: [["学問", "見た分だけ身につく", "十五分でも力になる"], ["仕事", "学びがすぐ役に立つ", "あせらず一つずつ"], ["金運", "知識が節約に変わる", "まず記録から吉"], ["健康", "よく寝て、よく覚える", "休む日も学びのうち"], ["待ち人", "学ぶ仲間があらわれる", "動けば出会いあり"], ["願い事", "続ければ必ず近づく", "小さく始めてかなう"]],
      go: [["大人の常識チェックで運だめし", "/quiz/joshiki/"], ["今日見る1本を選ぶ", "/start/"], ["7日の学習プランを作る", "/study-plan/"]] },
    ai: { name: "manapick AI", box: "AIくじ", c: "#d3281e", on: "#fff", paper: "#fbf3ef", deep: "#7d130c", art: '<rect x="14" y="20" width="36" height="28" rx="8" fill="#d3281e"/><circle cx="26" cy="33" r="4" fill="#fff"/><circle cx="38" cy="33" r="4" fill="#fff"/><path d="M32 20v-8" stroke="#7d130c" stroke-width="4"/><circle cx="32" cy="10" r="4" fill="#ffb000"/><path d="M26 42h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
      say: ["AIが、最高の相棒になる年。面倒だった仕事が片づき、やりたいことに時間が使えます。", "ためした数だけ、上手になる年。いつもの作業をひとつ、AIに頼んでみましょう。", "言葉をひとつ足すだけで、答えが見ちがえます。頼み方をみがくほど、運が開きます。", "合う道具に出会える年。無料で試して、手になじむものを選べば間違いなし。", "半分はAI、半分は自分。最後に自分の目で確かめる人が、いちばん強い年です。", "出番は、これから。いま覚えた使い方が、年の後半に大きく効いてきます。", "まちがいに気づける目が育つ年。確かめるくせが、あなたの宝物になります。", "いちど全部やり直すと、前よりずっと良くなる年。リセットは、進化の合図です。"],
      items: [["頼み方", "ひと言で名文が出る", "具体的に書くと吉"], ["仕事", "早く帰れる日がふえる", "まず一つ任せて吉"], ["学び", "聞くほど深くなる", "わからない所を聞く"], ["お金", "無料の枠で十分よし", "使わぬ契約を見直す"], ["創作", "ひらめきが形になる", "下書きから始めて吉"], ["待ち人", "良い道具と出会う", "新機能とともに来る"]],
      go: [["自分に合うAIを診断する", "/ai-shindan/"], ["AIへの頼み方を作る", "/tools/prompt/"], ["無料でどこまで使えるか見る", "/free-limits/"]] },
    license: { name: "manapick license", box: "合格くじ", c: "#15803d", on: "#fff", paper: "#f1f7ef", deep: "#0c4a24", art: '<circle cx="32" cy="32" r="23" fill="none" stroke="#c8202f" stroke-width="5"/><text x="32" y="40" text-anchor="middle" font-size="21" font-weight="900" fill="#c8202f">合格</text>',
      say: ["努力が、そのまま点数になる年。申し込んだ日から、合格への道がまっすぐ伸びます。", "計画どおりに進む年。試験日を手帳に書けば、毎日の勉強が楽しくなります。", "小さな合格が、次の合格を呼ぶ年。まずは短い時間で取れる資格から。", "選んだ資格が、道を照らす年。迷ったら、好きなことに近いほうが吉。", "半分まで来たら、もう引き返せない楽しさ。過去問が、いちばんの味方です。", "合格の花は、おそく咲いて長もちします。基礎をかためるほど、強くなる年。", "苦手が見つかれば、もう半分は勝ち。つまずいた所こそ、点がのびる場所です。", "ここが、合格物語の第一章。あとで「あの年に始めた」と話せる、大事な年です。"],
      items: [["試験", "見た問題がよく出る", "過去問三回で道開く"], ["勉強", "朝の三十分が大吉", "寝る前の復習が吉"], ["申し込み", "早いほど身が入る", "日程の確認から吉"], ["教材", "一冊をやりきって吉", "薄い本から始めて吉"], ["体調", "当日も絶好調", "前日は早寝が吉"], ["願い事", "番号、そこにあり", "続ければ番号あり"]],
      go: [["自分に合う資格を診断する", "/shindan/"], ["資格の難易度を見てみる", "/ranking/difficulty/"], ["試験日から1日の時間を出す", "/tools/study-pace/"]] },
    career: { name: "manapick career", box: "しごとくじ", c: "#ffd700", on: "#15171d", paper: "#fffbea", deep: "#14213d", art: '<rect x="8" y="20" width="48" height="32" rx="6" fill="#14213d"/><path d="M24 20v-6h16v6" fill="none" stroke="#14213d" stroke-width="5"/><path d="M8 34h48" stroke="#ffd700" stroke-width="4"/><rect x="28" y="30" width="8" height="9" rx="2" fill="#ffd700"/>',
      say: ["あなたの良さに、まわりが気づく年。声がかかったら、一歩ふみ出してみましょう。", "働き方が、ととのう年。大切にしたいことを三つ書くと、進む道が見えてきます。", "小さな「ありがとう」が集まる年。それが、いちばんの実績になります。", "新しい仕事を知るほど、運が開く年。のぞいてみるだけでも、道はふえます。", "動くも吉、とどまるも吉。どちらも正解になるように、あなたが育っていく年です。", "あせらなくて大丈夫。いま覚えていることが、年の後半に、ぴたりと役に立ちます。", "立ち止まって考えた人が、いちばん遠くへ行ける年。休むことも、大事な仕事です。", "大きく変わる前ぶれの年。自分の本音に気づくほど、行きたい場所が見えてきます。"],
      items: [["仕事", "得意が役目になる", "一つほめられて吉"], ["転職", "良い縁、向こうから", "調べるだけでも吉"], ["給料", "明細を見て得をする", "手取りを知って吉"], ["休み", "有給がよく取れる", "先に予定を入れて吉"], ["人間関係", "味方がふえる", "あいさつから開ける"], ["待ち人", "良い上司、良い仲間", "思わぬ席にいる"]],
      go: [["自分の働き方タイプを知る", "/route/"], ["有給が何日あるか調べる", "/tools/paid-leave/"], ["ひとりで始める仕事を見る", "/guide/hitori-shigoto-24-guide/"]] },
    company: { name: "manapick company", box: "企業くじ", c: "#be185d", on: "#fff", paper: "#fdf4f0", deep: "#6b0f38", art: '<rect x="9" y="36" width="11" height="18" fill="#f3a6c4"/><rect x="26" y="26" width="11" height="28" fill="#dd5c92"/><rect x="43" y="14" width="11" height="40" fill="#be185d"/><path d="M6 58h52" stroke="#6b0f38" stroke-width="4"/>',
      say: ["数字の向こうに、物語が見える年。気になる会社を一社読むたび、世の中が広がります。", "良い会社との縁が深まる年。名前だけ知っていた会社に、意外な顔があります。", "こつこつ増える黒字の年。むだを一つやめると、心にも余裕が生まれます。", "くらべるほど、見る目が育つ年。二社を並べると、選ぶ理由が見えてきます。", "売上は半分、残りは信用。約束を守るあなたに、まわりの評価がついてきます。", "先に投資、あとから実り。いま学んだ数字の読み方が、長く味方になります。", "いったん立て直しの年。強い会社ほど、苦しい年のあとに大きくなっています。", "創業のときは、だれもがゼロから。ここから始まる、あなたの物語が楽しみです。"],
      items: [["就活", "良い会社とめぐり合う", "一社ずつ読んで吉"], ["商売", "お客さんの声に福", "小さく試して吉"], ["貯蓄", "気づけばふえている", "先に取り分けて吉"], ["決算", "読めると世界が変わる", "まず売上から見て吉"], ["信用", "約束が味方を呼ぶ", "早めの返事が吉"], ["待ち人", "名刺の先にあり", "同じ業界にあり"]],
      go: [["家賃を払って毎月いくら残る？", "/compare/left/"], ["平均年収ランキングを見る", "/ranking/avg-salary/"], ["気になる会社をさがす", "/#search"]] },
    politics: { name: "manapick politics", box: "六法くじ", c: "#6d28d9", on: "#fff", paper: "#f6f2fd", deep: "#3b1478", art: '<path d="M32 10v42M18 54h28" stroke="#3b1478" stroke-width="5" stroke-linecap="round"/><path d="M12 20h40" stroke="#6d28d9" stroke-width="5" stroke-linecap="round"/><path d="M4 38a9 9 0 0 0 18 0l-9-16zM42 38a9 9 0 0 0 18 0l-9-16z" fill="#a78bfa"/>',
      say: ["知っていることが、あなたを守る年。困ったときほど、落ち着いて道を選べます。", "話し合いが、うまく運ぶ年。相手の言い分を先に聞くと、答えが近づきます。", "しくみがわかると、ニュースがおもしろい年。一日ひとつ、言葉を覚えて吉。", "約束ごとに、良い風がふく年。大事なことは紙に書くと、もっと安心です。", "賛成も反対も、どちらも知ってちょうどよい。両方見る人に、知恵が集まります。", "判決を急がない年。よく調べてから決めたことが、あとで大きな力になります。", "ひとりで悩まないと決めれば、道が開く年。相談した分だけ、心が軽くなります。", "逆転の一年。しくみを一つ知るたびに、心強い味方が、ひとりずつふえていきます。"],
      items: [["契約", "良い約束が結べる", "読んでから印を押す"], ["争い事", "話し合いで円満", "聞き役にまわって吉"], ["届け出", "すんなり受けつけ", "期限より早くて吉"], ["一票", "あなたの声が届く", "調べて選んで吉"], ["家族", "話すほど仲良く", "先のことを話して吉"], ["願い事", "知れば道あり", "窓口に聞いて開ける"]],
      go: [["3分クイズで腕だめし", "/quiz/"], ["暮らしを守る決まりを読む", "/law/"], ["期限の日を計算する", "/tools/deadline/"]] },
    saincho: { name: "サ印帳", box: "ととのいくじ", c: "#b4532a", on: "#fff", paper: "#fbf5e9", deep: "#4a2413", art: '<path d="M10 40h44a22 16 0 0 1-44 0z" fill="#b4532a"/><path d="M20 32c-5-6 5-9 0-16M32 32c-5-6 5-9 0-16M44 32c-5-6 5-9 0-16" fill="none" stroke="#4a2413" stroke-width="4" stroke-linecap="round"/>',
      say: ["今年は、どこへ行っても良い湯。新しい一湯の扉をあけるたび、心がととのいます。", "湯めぐりがはかどる年。行きたかったあの施設に、ふと時間ができます。", "近所の銭湯に、福あり。いつもの湯が、いつもより気持ちよく感じる年です。", "熱い、冷たい、休む。その流れのように、仕事も休みもうまくまわります。", "半身浴くらいが、ちょうどよい。がんばりすぎない日に、良いことがあります。", "あとから、じんわりあたたまる年。ゆっくり休んだ分だけ、元気が続きます。", "いまは、水風呂の時間。このあとの休憩が、いちばん気持ちいいと決まっています。", "あか落としの年。去年のつかれを全部流して、つるつるの心で新しい一年へ。"],
      items: [["湯運", "名湯にめぐり合う", "近場にかくれた名湯"], ["ととのい", "深く、おだやか", "無理せず短めが吉"], ["旅行", "湯けむりの先に福", "日帰りでも大満足"], ["健康", "よくねむれる年", "水分をとって吉"], ["仲間", "サウナ友だちふえる", "番台で笑顔に会う"], ["願い事", "押印の数だけ近づく", "一湯ずつかなう"]],
      go: [["今日行ける湯をさがす", "/"], ["サウナの入り方を見る", "/guide/"], ["新しくできた湯のニュース", "/news/"]] }
  };
  var ALL = [["manapick", "https://manapick.app/"], ["ai", "https://ai.manapick.app/"], ["license", "https://license.manapick.app/"], ["career", "https://career.manapick.app/"], ["company", "https://company.manapick.app/"], ["politics", "https://politics.manapick.app/"], ["saincho", "https://saincho.jp/"]];
  var T = S[K], still = W.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, mem = null, last = null;
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.r >= 0 && v.r < 8) return v; } catch (e) { /* 保存できない端末 */ } return mem; }
  function rnd(n) { try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } }
  function draw() { // 引けるのは1回だけ。先に結果を決めて残してから、動きを見せる
    var v = read(); if (v) return v;
    var t = rnd(100), r = 0; while (t >= WEIGHT[r]) { t -= WEIGHT[r]; r++; }
    v = mem = { r: r, n: 1 + rnd(48), g: rnd(3) };
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* 保存できない端末 */ }
    return v;
  }
  function kan(n) { return n < 11 ? NUM[n - 1] : (n < 20 ? "十" : NUM[Math.floor(n / 10) - 1] + "十") + (n % 10 ? NUM[(n % 10) - 1] : ""); }
  function ga(name, p) { try { if (W.gtag) W.gtag("event", name, p); } catch (e) { /* 計測できない */ } }
  var MIN = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif', GO = '"Hiragino Sans","Noto Sans JP",sans-serif';
  var css = '.omk,.omk *{box-sizing:border-box}.omk{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;-webkit-overflow-scrolling:touch;padding:18px 12px 28px;background:rgba(16,17,22,.74);font-family:' + MIN + ';color:#2a1f1c;opacity:0;transition:opacity .25s}.omk.on{opacity:1}'
    + '.omk-in{position:relative;line-break:strict;width:min(100%,380px);margin:auto;text-align:center}.omk .omk-x{position:absolute;z-index:3;right:-2px;top:-6px;width:46px;height:46px;padding:0;border:2px solid #fff;border-radius:50%;background:#15171d;color:#fff;font:700 24px/1 sans-serif;cursor:pointer}'
    + '.omk-card{padding:28px 20px 24px;border-radius:14px;background:var(--p);border:3px solid var(--d);outline:1.5px solid var(--d);outline-offset:-10px}.omk h2.omk-t{margin:6px 0;padding:0;border:0;background:none;font-size:31px;font-weight:800;line-height:1.35;font-family:' + MIN + ';color:#2a1f1c;letter-spacing:.06em;text-align:center}.omk h2.omk-t::before,.omk h2.omk-t::after{content:none}.omk p{margin:0;max-width:none;font-family:inherit;color:inherit}.omk .omk-lead{font-size:16px;line-height:1.9}'
    + '.omk-box>svg{display:block;width:170px!important;height:252px!important;max-width:none;flex:none}'   /* サイト共通の svg の大きさ指定に負けないように */
    + '.omk-stage{position:relative;height:292px;margin:6px 0 2px}.omk-box{position:absolute;left:50%;top:18px;width:170px;height:252px;margin-left:-85px;transform-origin:50% 60%}.omk-stick{position:absolute;left:50%;top:60px;width:24px;height:128px;margin-left:-12px;border-radius:0 0 3px 3px;background:#ecd3a0;border:2px solid #8a6330;opacity:0;font-size:14px;font-weight:800;line-height:1.15;writing-mode:vertical-rl;display:flex;align-items:center;justify-content:flex-end;padding:0 0 7px;color:#5a3a14}'
    + '.omk button.omk-go,.omk a.omk-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;margin:12px 0 0;padding:12px 18px;border:3px solid var(--d);border-radius:32px;background:var(--c);color:var(--o);font-family:' + GO + ';font-size:19px;font-weight:800;line-height:1.4;text-decoration:none;cursor:pointer}.omk .omk-go:focus-visible,.omk .omk-x:focus-visible,.omk-sub:focus-visible,.omk-net a:focus-visible,.omk-chip:focus-visible{outline:4px solid #7fb0ff;outline-offset:2px}.omk .omk-note{margin-top:12px;font-size:14px;line-height:1.75;color:#5d4d47;font-family:' + GO + '}'
    + '.omk-shake .omk-box{animation:omkS 1.5s ease-in-out}.omk-flip .omk-box{animation:omkF .5s ease-in-out forwards}.omk-out .omk-box{transform:translateY(-88px) scale(.82) rotate(180deg)}.omk-out .omk-stick{opacity:1;animation:omkP .7s cubic-bezier(.2,1.2,.4,1) forwards}@keyframes omkS{0%,100%{transform:none}10%,34%,58%,82%{transform:rotate(-13deg) translate(-9px,-8px)}22%,46%,70%,92%{transform:rotate(13deg) translate(9px,-8px)}}@keyframes omkF{to{transform:translateY(-88px) scale(.82) rotate(180deg)}}@keyframes omkP{from{transform:none}to{transform:translateY(100px)}}'
    + '.omk-slip{position:relative;width:min(100%,322px);margin:0 auto;padding:16px 14px 18px;background:var(--p);transform-origin:50% 0;box-shadow:0 14px 34px rgba(0,0,0,.35)}.omk-open .omk-slip{animation:omkO .75s cubic-bezier(.2,.8,.3,1)}@keyframes omkO{from{transform:scaleY(.03);opacity:.4}to{transform:none;opacity:1}}'
    + '.omk-head{display:flex;align-items:center;justify-content:center;gap:12px;margin:0 6px 13px;padding:7px 6px;border:2px solid var(--d);outline:1.5px solid var(--d);outline-offset:3px;font-weight:800;font-size:23px;letter-spacing:.2em;color:var(--d);background:#fffdf8}.omk-head svg{width:34px;height:34px;flex:none}'
    + '.omk-frame{padding:12px 8px 14px;border:4px solid var(--d);outline:1.5px solid var(--d);outline-offset:3px;background:#fffdf8}.omk .omk-no{font-size:16px;font-weight:700;letter-spacing:.3em}.omk-rank{display:inline-flex;writing-mode:vertical-rl;min-height:118px;align-items:center;justify-content:center;margin:8px 0 10px;padding:4px 12px;border-left:2px solid #2a1f1c;border-right:2px solid #2a1f1c;font-size:46px;font-weight:800;line-height:1.15;letter-spacing:.08em;color:var(--r)}'
    + '.omk .omk-say{writing-mode:vertical-rl;height:182px;width:max-content;margin:0 auto 12px;font-size:16.5px;line-height:1.72;letter-spacing:.05em;text-align:start;font-weight:600}.omk ul.omk-items{writing-mode:vertical-rl;height:222px;width:max-content;margin:0 auto;padding:0;border:0;font-size:15px;line-height:2;letter-spacing:.03em;text-align:start;list-style:none}.omk ul.omk-items li{margin:0;padding:0;border:0;list-style:none;white-space:nowrap;font-size:inherit;line-height:inherit;color:inherit;background:none}.omk ul.omk-items li::before{content:none}.omk-items b{font-weight:800;color:var(--r)}.omk-bar{height:2px;margin:0 16px 12px;background:#2a1f1c}'
    + '.omk-after{margin-top:14px;padding:14px 14px 16px;border-radius:14px;background:#fff;color:#1b1d24;font-family:' + GO + '}.omk .omk-after p{font-size:15px;line-height:1.7;font-weight:700}.omk-net{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0 0}.omk .omk-net a{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:6px 13px;border:2px solid #15171d;border-radius:22px;background:#fff;color:#15171d;font-size:14px;font-weight:700;text-decoration:none}.omk-net i{width:13px;height:13px;border-radius:50%;border:1.5px solid #15171d}.omk-row{display:flex;gap:8px;margin-top:14px}.omk .omk-sub{flex:1;min-height:48px;border:2px solid #15171d;border-radius:24px;background:#fff;color:#15171d;font-family:' + GO + ';font-size:15px;font-weight:700;line-height:1.3;cursor:pointer}'
    + '.omk-petal{position:absolute;z-index:2;top:-20px;width:13px;height:13px;border-radius:80% 0 80% 0;background:var(--c);opacity:.9;pointer-events:none;animation:omkL linear forwards}@keyframes omkL{to{transform:translate(var(--x),760px) rotate(560deg);opacity:0}}'
    + '.omk-chip{position:fixed;z-index:60;left:10px;bottom:calc(96px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:6px;min-height:46px;padding:6px 15px 6px 9px;border:2.5px solid ' + T.deep + ';border-radius:24px;background:' + T.paper + ';color:#2a1f1c;font-family:' + GO + ';font-size:14px;font-weight:800;line-height:1.2;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.2)}.omk-chip[hidden]{display:none}.omk-chip svg{width:28px;height:28px}@media(min-width:900px){.omk-chip{bottom:22px;left:18px}}@media(prefers-reduced-motion:reduce){.omk,.omk *{animation:none!important;transition:none!important}}';
  function icon() { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + T.art + "</svg>"; }
  function boxSvg() {
    var a = T.box.split(""), g = Math.min(34, 138 / a.length);
    return '<svg viewBox="0 0 170 252" width="170" height="252" aria-hidden="true"><path d="M28 30 58 12h54l30 18v196l-30 16H58l-30-16z" fill="' + T.c + '" stroke="' + T.deep + '" stroke-width="5" stroke-linejoin="round"/><path d="M58 48v194M112 48v194" stroke="' + T.deep + '" stroke-width="3" opacity=".55"/><path d="M28 30l30 18h54l30-18-30-18H58z" fill="' + T.deep + '"/><circle cx="85" cy="30" r="8" fill="#0c0c10" stroke="#ecd3a0" stroke-width="3"/><rect x="63" y="66" width="44" height="150" rx="3" fill="#fffdf8" stroke="' + T.deep + '" stroke-width="3"/>'
      + a.map(function (c, i) { return '<text x="85" y="' + (141 - (a.length - 1) * g / 2 + i * g + 9) + '" text-anchor="middle" font-size="' + Math.min(27, g - 1) + '" font-weight="800" fill="#2a1f1c" font-family="Hiragino Mincho ProN,Yu Mincho,serif">' + c + "</text>"; }).join("") + "</svg>";
  }
  var root, chip;
  function mount() { if (!D.getElementById("omk-css")) { var s = D.createElement("style"); s.id = "omk-css"; s.textContent = css; D.head.appendChild(s); } }
  function open() {
    if (root) return; mount(); last = D.activeElement;
    root = D.createElement("div"); root.className = "omk google-anno-skip"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "2027年のおみくじ");
    root.style.cssText = "--c:" + T.c + ";--o:" + T.on + ";--p:" + T.paper + ";--d:" + T.deep + ";--r:" + (K === "career" ? "#8a5a00" : T.c);
    root.innerHTML = '<div class="omk-in"><button type="button" class="omk-x" aria-label="おみくじを閉じる">×</button><div class="omk-body" aria-live="polite"></div></div>';
    D.body.appendChild(root); D.documentElement.style.overflow = "hidden";
    root.querySelector(".omk-x").onclick = close;
    root.addEventListener("click", function (e) { if (e.target === root) close(); });
    D.addEventListener("keydown", key, true);
    if (read()) result(false); else first();
    requestAnimationFrame(function () { if (root) root.classList.add("on"); });
    if (chip) chip.hidden = true;
  }
  function key(e) {
    if (!root) return;
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    var f = root.querySelectorAll("button:not([disabled]),a[href]"), a = f[0], z = f[f.length - 1];
    if (!root.contains(D.activeElement)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  function seen() { try { sessionStorage.setItem(KEY + "-seen", "1"); } catch (e) { /* 保存できない端末 */ } }
  function close() {
    if (!root) return; D.removeEventListener("keydown", key, true); root.remove(); root = null; D.documentElement.style.overflow = "";
    seen(); showChip(); if (last && last.focus) last.focus({ preventScroll: true });
  }
  function showChip() {
    mount();
    if (!chip) { chip = D.createElement("button"); chip.type = "button"; chip.className = "omk-chip google-anno-skip"; chip.onclick = open; D.body.appendChild(chip); }
    chip.innerHTML = icon() + "<span>" + (read() ? "引いたおみくじ" : "おみくじを引く") + "</span>"; chip.hidden = false;
  }
  function first() {
    var b = root.querySelector(".omk-body");
    b.innerHTML = '<div class="omk-card"><p class="omk-lead">明けましておめでとうございます</p><h2 class="omk-t">' + T.box + '</h2><div class="omk-stage"><div class="omk-stick"></div><div class="omk-box">' + boxSvg() + '</div></div><button type="button" class="omk-go">おみくじを引く</button><p class="omk-note">元日だけの運だめしです。' + T.name + "で引けるのは1回だけ。引き直しはできません。</p></div>";
    var go = b.querySelector(".omk-go"); go.focus({ preventScroll: true });
    go.onclick = function () {
      go.disabled = true; go.textContent = "ふっています…"; go.style.opacity = ".75";
      var v = draw(), st = b.querySelector(".omk-stage"); ga("omikuji_draw", { site: K, rank: RANK[v.r] });
      if (still) { result(true); return; }
      b.querySelector(".omk-stick").textContent = kan(v.n) + "番";
      st.classList.add("omk-shake");
      setTimeout(function () { st.classList.remove("omk-shake"); st.classList.add("omk-flip"); }, 1500);
      setTimeout(function () { st.classList.add("omk-out"); st.classList.remove("omk-flip"); }, 2000);
      setTimeout(function () { if (root) result(true); }, 3350);
    };
  }
  function result(fresh) {
    var v = read(), g = T.go[v.g % T.go.length], up = v.r < 4 ? 1 : 2, b = root.querySelector(".omk-body");
    b.innerHTML = '<div class="omk-slip"><div class="omk-head">' + icon() + '<span>おみくじ</span></div><div class="omk-frame"><p class="omk-no">第' + kan(v.n) + '番</p><div class="omk-rank">' + RANK[v.r] + '</div><p class="omk-say">' + T.say[v.r] + '</p><div class="omk-bar"></div><ul class="omk-items">' + T.items.map(function (x) { return "<li><b>" + x[0] + "</b>　" + x[up] + "</li>"; }).join("") + "</ul></div></div>"
      + '<div class="omk-after"><p>今年の開運ページ</p><a class="omk-go" href="' + g[1] + '">' + g[0] + '</a><p style="margin-top:16px">ほかのサイトでも、1回ずつ引けます</p><div class="omk-net">' + ALL.filter(function (x) { return x[0] !== K; }).map(function (x) { return '<a href="' + x[1] + '"><i style="background:' + S[x[0]].c + '"></i>' + S[x[0]].box + "</a>"; }).join("") + '</div><div class="omk-row"><button type="button" class="omk-sub" data-share>結果を共有する</button><button type="button" class="omk-sub" data-close>閉じる</button></div></div>';
    if (fresh) {
      root.classList.add("omk-open"); root.scrollTop = 0;
      if (!still) { var inn = root.querySelector(".omk-in"); for (var i = 0; i < (v.r < 4 ? 26 : 14); i++) { var p = D.createElement("i"); p.className = "omk-petal"; p.style.cssText = "left:" + rnd(100) + "%;--x:" + (rnd(120) - 60) + "px;animation-duration:" + (2.6 + rnd(24) / 10) + "s;animation-delay:" + rnd(9) / 10 + "s;" + (i % 3 === 0 ? "background:#e8b64c" : i % 3 === 1 ? "background:#f4a9b8" : ""); inn.appendChild(p); setTimeout((function (q) { return function () { q.remove(); }; })(p), 6500); } }
    }
    b.querySelector("[data-close]").onclick = close;
    b.querySelector(".omk-after .omk-go").addEventListener("click", function () { ga("omikuji_go", { site: K, href: g[1] }); seen(); if (g[1].indexOf("#") > 0) close(); });
    b.querySelector("[data-share]").onclick = function (ev) {
      var btn = ev.currentTarget, text = T.name + "の「" + T.box + "」で" + RANK[v.r] + "が出ました！\n" + T.say[v.r], url = location.origin + "/";
      ga("omikuji_share", { site: K });
      if (navigator.share) navigator.share({ text: text, url: url }).catch(function () { /* やめたとき */ });
      else if (navigator.clipboard) navigator.clipboard.writeText(text + "\n" + url).then(function () { btn.textContent = "コピーしました"; });
    };
    if (fresh) root.querySelector(".omk-x").focus({ preventScroll: true });
  }
  function begin() {
    if (/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)) return;
    var s = false; try { s = sessionStorage.getItem(KEY + "-seen") === "1"; } catch (e) { /* 保存できない端末 */ }
    if (s || read()) showChip(); else later();
  }
  /* 別の案内（初回の説明など）が開いている間は待ち、閉じてから出す */
  function later() { if (D.querySelector("dialog[open]")) setTimeout(later, 600); else open(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", begin); else begin();
})();
