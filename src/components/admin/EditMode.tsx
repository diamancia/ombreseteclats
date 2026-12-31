"use client";
import { createContext, useContext, useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Pencil, X } from "lucide-react";
import { TOKEN_KEY } from "@/lib/storage";

// Mode édition directe sur la page ("headless CMS") — activé via ?edit=1 depuis le bouton
// "Éditer" de Paramètres > Navigation, uniquement si un token admin est présent (sinon la
// page s'affiche normalement, sans rien de spécial).
const EditModeContext = createContext(false);

export function useEditMode() {
  return useContext(EditModeContext);
}

// Isolé dans son propre composant, suspendu seul : useSearchParams() exige une frontière
// Suspense, mais si celle-ci enveloppait toute la page (comme avant), le fallback ET le
// contenu réel étaient chacun rendus une fois côté serveur — la page entière dupliquée dans
// le HTML (deux <footer>, deux <h2> par section...), invisible après hydratation mais présent
// dans le HTML brut envoyé au navigateur et aux robots.
function EditModeDetector({ onChange }: { onChange: (active: boolean) => void }) {
  const sp = useSearchParams();
  const requested = sp.get("edit") === "1";

  useEffect(() => {
    onChange(requested && !!localStorage.getItem(TOKEN_KEY));
  }, [requested, onChange]);

  return null;
}

export default function EditModeProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(false);

  return (
    <EditModeContext.Provider value={active}>
      <Suspense fallback={null}>
        <EditModeDetector onChange={setActive} />
      </Suspense>
      {active && (
        <div className="sticky top-0 z-50 flex items-center justify-center gap-3 bg-[#6c5ce7] py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-md">
          <Pencil className="h-3.5 w-3.5" />
          Mode édition — clique sur un texte encadré pour le modifier
          <a
            href={typeof window !== "undefined" ? window.location.pathname : "/"}
            className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 hover:bg-white/30"
          >
            <X className="h-3 w-3" /> Quitter
          </a>
        </div>
      )}
      {children}
    </EditModeContext.Provider>
  );
}
