"use client";
import { useEffect, useRef } from "react";
import { countHtml, LANDING_CSS } from "@/lib/landing/core";
import { track } from "@/lib/track";

// Affiche une landing page déjà rendue côté serveur et fait vivre son compte à rebours.
export default function LandingView({ html, name }: { html: string; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    track("ViewContent", { name });
    const tick = () =>
      ref.current?.querySelectorAll<HTMLElement>(".lp-count").forEach((el) => {
        el.innerHTML = countHtml(el.dataset.end || "");
      });
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [name]);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS }} />
      <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
