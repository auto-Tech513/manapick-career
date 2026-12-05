"use client";
// サーバー部品から使う lucide アイコンの入口（perf-1205）。
// lucide-react のアイコンをサーバー部品で直接描くと、クライアント部品（Icon）の props として形のデータ（iconNode）が
// アイコンごとに RSC（HTML 内の __next_f）へ書き出される（全ページ合計 約2.25MB）。この "use client" の入口を通すと、
// RSC にはアイコンへの参照と props（aria-hidden など）だけが入り、HTML に描かれる <svg> は lucide-react と同じ（同じ部品で描く）。
export {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, Blocks, BookOpenCheck, BookOpenText, Bot, BriefcaseBusiness,
  Building2, CalendarCheck2, CalendarDays, Check, CheckCircle2, ChevronRight, CircleAlert, Clock3, Database, ExternalLink, FileText,
  GraduationCap, ListTree, Mail, MessageCircle, Newspaper, Palette, SearchCheck, ShieldCheck, ShoppingBag, Sparkles, UsersRound,
} from "lucide-react";
