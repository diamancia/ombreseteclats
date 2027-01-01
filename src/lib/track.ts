"use client";
import type { MarketingIds } from "./marketing";

// Un seul appel track() pour toutes les régies. Rien n'est chargé ni envoyé avant l'accord du
// visiteur : jusque-là les évènements attendent en mémoire, puis sont effacés en cas de refus.
// Aucune donnée personnelle (nom, email, téléphone, adresse) n'est transmise.
export type TrackEvent = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase" | "Lead";
export type TrackItem = { id: string; name: string; price: number; quantity: number };
export type TrackData = { name?: string; value?: number; items?: TrackItem[]; orderId?: string };

const CUR = "MAD";
let state: "wait" | "on" | "off" = "wait";
let queue: [TrackEvent, TrackData][] = [];
let ids: MarketingIds = {};

export function track(ev: TrackEvent, data: TrackData = {}) {
  if (typeof window === "undefined" || state === "off") return;
  if (state === "wait") {
    if (queue.length < 30) queue.push([ev, data]);
    return;
  }
  send(ev, data);
}

export function stopTrackers() {
  state = "off";
  queue = [];
}

export function startTrackers(m: MarketingIds) {
  if (state === "on") return;
  if (!Object.keys(m).length) return stopTrackers();
  ids = m;
  load();
  state = "on";
  queue.forEach(([e, d]) => send(e, d));
  queue = [];
}

function inline(code: string) {
  const s = document.createElement("script");
  s.text = code;
  document.head.appendChild(s);
}

// Extraits officiels de chaque régie ; les identifiants ont été validés par cleanMarketing().
function load() {
  if (ids.meta)
    inline(`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq.disablePushState=true;fbq('init','${ids.meta}');`);
  if (ids.tiktok)
    inline(`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=r;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var s=d.createElement("script");s.async=!0;s.src=r+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(s,a)};ttq.load('${ids.tiktok}')}(window,document,'ttq');`);
  if (ids.snapchat)
    inline(`(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function(){a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};a.queue=[];var r=t.createElement('script');r.async=!0;r.src=n;var u=t.getElementsByTagName('script')[0];u.parentNode.insertBefore(r,u)})(window,document,'https://sc-static.net/scevent.min.js');snaptr('init','${ids.snapchat}');`);
  if (ids.pinterest)
    inline(`!function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[];n.version="3.0";var t=document.createElement("script");t.async=!0;t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");pintrk('load','${ids.pinterest}');`);
  const ads = ids.googleAds?.split("/")[0];
  if (ids.google || ads) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${ids.google || ads}`;
    document.head.appendChild(s);
    inline(`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${ids.google ? `gtag('config','${ids.google}');` : ""}${ads ? `gtag('config','${ads}');` : ""}`);
  }
}

const SNAP: Record<TrackEvent, string> = { PageView: "PAGE_VIEW", ViewContent: "VIEW_CONTENT", AddToCart: "ADD_CART", InitiateCheckout: "START_CHECKOUT", Purchase: "PURCHASE", Lead: "SIGN_UP" };
const PIN: Partial<Record<TrackEvent, string>> = { ViewContent: "pagevisit", AddToCart: "addtocart", Purchase: "checkout", Lead: "lead" };
const GA: Partial<Record<TrackEvent, string>> = { ViewContent: "view_item", AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", Purchase: "purchase", Lead: "generate_lead" };

function send(ev: TrackEvent, d: TrackData) {
  const w = window as any;
  const items = d.items || [];
  const list = items.map((i) => i.id);
  const qty = items.reduce((s, i) => s + i.quantity, 0);
  const money = d.value !== undefined ? { value: d.value, currency: CUR } : {};
  const attempt = (fn: () => void) => {
    try {
      fn();
    } catch {
      /* une régie en panne ne doit jamais gêner le site */
    }
  };
  if (ids.meta)
    attempt(() =>
      ev === "PageView"
        ? w.fbq("track", "PageView")
        : w.fbq(
            "track",
            ev,
            { content_name: d.name, ...(list.length ? { content_type: "product", content_ids: list, contents: items.map((i) => ({ id: i.id, quantity: i.quantity, item_price: i.price })) } : {}), ...money },
            d.orderId ? { eventID: d.orderId } : undefined
          )
    );
  if (ids.tiktok)
    attempt(() =>
      ev === "PageView"
        ? w.ttq.page()
        : w.ttq.track(
            ev,
            { description: d.name, ...(list.length ? { content_type: "product", contents: items.map((i) => ({ content_id: i.id, content_name: i.name, quantity: i.quantity, price: i.price })) } : {}), ...money },
            d.orderId ? { event_id: d.orderId } : undefined
          )
    );
  if (ids.snapchat)
    attempt(() => w.snaptr("track", SNAP[ev], { ...(list.length ? { item_ids: list, number_items: qty } : {}), ...(d.value !== undefined ? { price: d.value, currency: CUR } : {}), ...(d.orderId ? { transaction_id: d.orderId } : {}) }));
  if (ids.pinterest)
    attempt(() => {
      if (ev === "PageView") w.pintrk("page");
      else if (PIN[ev]) w.pintrk("track", PIN[ev], { ...money, ...(d.orderId ? { order_id: d.orderId } : {}), ...(list.length ? { order_quantity: qty, line_items: items.map((i) => ({ product_id: i.id, product_name: i.name, product_price: i.price, product_quantity: i.quantity })) } : {}) });
    });
  // Google compte lui-même les pages vues.
  if (w.gtag && GA[ev])
    attempt(() => {
      if (ids.google) w.gtag("event", GA[ev], { send_to: ids.google, ...money, ...(d.orderId ? { transaction_id: d.orderId } : {}), items: items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })) });
      if (ids.googleAds && ev === "Purchase") w.gtag("event", "conversion", { send_to: ids.googleAds, ...money, transaction_id: d.orderId });
    });
}
