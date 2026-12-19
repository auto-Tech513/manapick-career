"use client";
declare global{interface Window{gtag?:(...args:unknown[])=>void}}
export type CareerEvent="career_open"|"route_result"|"network_click"|"compare"|"pr_click"|"affiliate_click"|"workstyle_start"|"workstyle_complete"|"workstyle_action"|"signup_submit"|"points_earn"|"points_popup_show"|"points_popup_click"|"points_popup_close"|"points_entry_click"|"stamp_add"|"stamp_complete";
export function trackEvent(name:CareerEvent,params:Record<string,string|number|boolean>={}){window.gtag?.("event",name,params)}
