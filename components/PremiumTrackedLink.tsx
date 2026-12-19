"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { trackEvent, type CareerEvent } from "@/lib/analytics";

type PremiumTrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  eventName: Extract<CareerEvent, "premium_buy_click" | "premium_entry_click">;
  eventParams?: Record<string, string | number | boolean>;
};

/** クリック時に GA4 イベントを送るリンク（ai の TrackedAnchor と同型。遷移の挙動は通常の <a> と同じ） */
export default function PremiumTrackedLink({ eventName, eventParams, onClick, children, ...props }: PremiumTrackedLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    trackEvent(eventName, eventParams ?? {});
    onClick?.(event);
  }

  return (
    <a {...props} onClick={handleClick}>
      {children}
    </a>
  );
}
