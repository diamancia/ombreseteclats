"use client";
import { useEffect } from "react";
import { track } from "@/lib/track";

export default function TrackView({ id, name, price }: { id: string; name: string; price: number }) {
  useEffect(() => {
    track("ViewContent", { name, value: price, items: [{ id, name, price, quantity: 1 }] });
  }, [id, name, price]);
  return null;
}
