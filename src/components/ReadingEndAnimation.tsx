"use client";
import { useEffect, useRef, useState } from "react";

// Lingots qui s'empilent puis éclatent quand le lecteur atteint la fin de l'article.
const INGOTS = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]];
const SPARKS = [[10, 40, 30, 2.0], [82, 30, 38, 2.15], [50, 0, 46, 2.05], [2, 120, 22, 2.3], [90, 110, 26, 2.25], [34, 60, 20, 2.45], [66, 75, 18, 2.4]];

export default function ReadingEndAnimation() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRun(true);
          io.disconnect();
        }
      },
      { threshold: 0.8 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="relative mt-6 h-48 overflow-hidden">
      {run && (
        <div className="ingot-fx absolute inset-0">
          <div className="relative mx-auto h-full w-[310px] max-w-full">
            {INGOTS.map(([x, y], i) => (
              <svg key={i} viewBox="0 0 90 40" width="90" height="40" className="ingot-drop absolute" style={{ left: 18 + x * 92, bottom: 14 + y * 36, animationDelay: `${i * 0.28}s` }}>
                <path d="M14 6h62l12 28H2z" fill="#E0AE3A" />
                <path d="M14 6h62l4 9H10z" fill="#F7D978" />
                <path d="M2 34h86" stroke="#9C7118" strokeWidth="3" />
              </svg>
            ))}
            {SPARKS.map(([x, y, size, delay], i) => (
              <svg key={i} viewBox="0 0 24 24" width={size} height={size} className="ingot-spark absolute" style={{ left: `${x}%`, top: y, animationDelay: `${delay}s` }}>
                <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" fill="#F4A300" />
              </svg>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
