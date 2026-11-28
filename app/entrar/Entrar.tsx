"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { NIVELES, type Nivel } from "@/lib/datos";
import { useEstado } from "@/components/Estado";

type Modo = "entrar" | "registro" | "olvido" | "nueva";

export function Entrar() {
  const { conectado, yo, cargando, entrar, registrarse, recordarContrasena, cambiarContrasena } = useEstado();
  const router = useRouter();
  const params = useSearchParams();
  const [modo, setModo] = useState<Modo>((params.get("modo") as Modo) || "entrar");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Si ya ha entrado (y no está cambiando la contraseña), al inicio.
  useEffect(() => {
    if (yo && modo !== "nueva" && !cargando) router.replace("/");
  }, [yo, modo, cargando, router]);

  if (!conectado) {
    return (
      <div className="card pad">
        <h1 style={{ fontSize: 32 }}>Cuentas todavía no activadas</h1>
        <p>Ahora mismo la web funciona con datos de ejemplo. <Link href="/">Volver al inicio</Link></p>
      </div>
    );
  }

  const cambiar = (m: Modo) => {
    setModo(m);
    setError(null);
    setOk(null);
  };

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || "").trim();
    const password = String(f.get("password") || "");
    setEnviando(true);
    setError(null);
    let r: string | null = null;
    if (modo === "entrar") {
      r = await entrar(email, password);
      if (!r) router.replace("/");
    } else if (modo === "registro") {
      r = await registrarse({
        email, password,
        nombre: String(f.get("nombre") || "").trim().slice(0, 60),
        zona: String(f.get("zona") || "").trim().slice(0, 60),
        nivel: Number(f.get("nivel")) as Nivel,
      });
      if (r === "CONFIRMAR") {
        r = null;
        setOk(`Te hemos enviado un correo a ${email}. Ábrelo y pulsa el enlace para activar tu cuenta (si no lo ves, mira en spam).`);
      } else if (!r) router.replace("/");
    } else if (modo === "olvido") {
      r = await recordarContrasena(email);
      if (!r) setOk(`Si hay una cuenta con ${email}, te llegará un correo con un enlace para elegir otra contraseña.`);
    } else {
      r = await cambiarContrasena(password);
      if (!r) {
        setOk("Contraseña cambiada.");
        setTimeout(() => router.replace("/"), 1200);
      }
    }
    setError(r);
    setEnviando(false);
  };

  const titulo = { entrar: "Entrar", registro: "Crear cuenta", olvido: "Recuperar contraseña", nueva: "Elige una contraseña nueva" }[modo];
  const boton = { entrar: "Entrar", registro: "Crear cuenta", olvido: "Enviar enlace", nueva: "Guardar contraseña" }[modo];

  return (
    <div className="card pad" style={{ maxWidth: 480, margin: "0 auto" }}>
      {(modo === "entrar" || modo === "registro") && (
        <div className="seg" role="tablist" style={{ marginBottom: 16 }}>
          <button role="tab" aria-selected={modo === "entrar"} className={modo === "entrar" ? "on" : ""} onClick={() => cambiar("entrar")}>Entrar</button>
          <button role="tab" aria-selected={modo === "registro"} className={modo === "registro" ? "on" : ""} onClick={() => cambiar("registro")}>Crear cuenta</button>
        </div>
      )}
      <h1 style={{ fontSize: 34, marginBottom: 12 }}>{titulo}</h1>
      {ok ? (
        <div className="info" role="status" style={{ marginTop: 0 }}>{ok}</div>
      ) : (
        <form className="dlg" style={{ padding: 0 }} onSubmit={enviar} key={modo}>
          {modo === "registro" && (
            <>
              <label>Tu nombre<input name="nombre" required maxLength={60} autoComplete="name" placeholder="Como quieres que te vean" /></label>
              <label>Zona<input name="zona" maxLength={60} placeholder="Por ejemplo: Zaragoza" /></label>
              <label>Tu nivel en montaña
                <select name="nivel" defaultValue="0">
                  {NIVELES.map((n, i) => <option key={n} value={i}>{n}</option>)}
                </select>
              </label>
            </>
          )}
          {modo !== "nueva" && (
            <label>Correo electrónico<input name="email" type="email" required autoComplete="email" /></label>
          )}
          {modo !== "olvido" && (
            <label>{modo === "nueva" ? "Contraseña nueva" : "Contraseña"}
              <input name="password" type="password" required minLength={6}
                autoComplete={modo === "entrar" ? "current-password" : "new-password"} />
            </label>
          )}
          {modo === "registro" && (
            <p className="mut" style={{ margin: 0 }}>
              Al crear la cuenta aceptas que cada persona es responsable de su seguridad en la montaña. Cordada pone en contacto, pero no organiza ni guía salidas.
            </p>
          )}
          {error && <div className="alert" role="alert" style={{ margin: 0 }}>{error}</div>}
          <button className="btn" disabled={enviando}>{enviando ? "Un momento…" : boton}</button>
        </form>
      )}
      <p style={{ margin: "14px 0 0" }}>
        {modo === "entrar" && <button className="link" onClick={() => cambiar("olvido")}>¿Has olvidado la contraseña?</button>}
        {(modo === "olvido" || (ok && modo === "registro")) && <button className="link" onClick={() => cambiar("entrar")}>Volver a entrar</button>}
      </p>
    </div>
  );
}
