import Link from "next/link";
import SiteFoot from "./SiteFoot";

/** フッター。形は6サイト共通の部品 SiteFoot、中身は content/site-foot.json */
export default function NetworkFooter() {
  return (
    <SiteFoot
      brand={<Link href="/" className="foot-logo" aria-label="manapick career トップ"><span className="wm"><span className="wm-m">manapick</span><span className="wm-sub">career</span></span></Link>}
    />
  );
}
