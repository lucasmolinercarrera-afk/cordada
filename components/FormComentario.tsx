"use client";
import { useState, type FormEvent, type RefObject } from "react";
import { useEstado } from "./Estado";

export function FormComentario({ actividad, campo, pista = "Escribe un comentario" }: {
  actividad: number;
  campo?: RefObject<HTMLInputElement | null>;
  pista?: string;
}) {
  const { comentar } = useEstado();
  const [texto, setTexto] = useState("");
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const t = texto.trim();
    if (!t) return;
    comentar(actividad, t);
    setTexto("");
  };
  return (
    <form className="add" onSubmit={enviar}>
      <input ref={campo} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={pista} aria-label="Comentario" />
      <button className="btn">Enviar</button>
    </form>
  );
}
