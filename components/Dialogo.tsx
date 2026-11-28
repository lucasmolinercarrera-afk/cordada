"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Ventana emergente nativa del navegador (<dialog>), controlada con `abierto`. */
export function Dialogo({ abierto, alCerrar, children, etiqueta }: {
  abierto: boolean;
  alCerrar: () => void;
  children: ReactNode;
  etiqueta: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);
  return (
    <dialog ref={ref} onClose={alCerrar} aria-label={etiqueta}>
      {children}
    </dialog>
  );
}
